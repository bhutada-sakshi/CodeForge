const axios = require('axios');
const crypto = require('crypto');

const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
const resultStore = new Map();

const getLanguageById = (lang) => {
    const language = {
        "c": "gcc-head-c",
        "c++": "gcc-head",
        "java": "openjdk-jdk-22+36",
        "python": "cpython-3.12.16",
        "javascript": "nodejs-20.17.0",
        "typescript": "typescript-5.6.2"
    };

    if (typeof lang !== 'string') return undefined;
    return language[lang.trim().toLowerCase()];
};

const waiting = (timer) => new Promise((resolve) => setTimeout(resolve, timer));

const normalizeOutput = (value) => String(value ?? '').replace(/\r\n/g, '\n').trim();

const prepareSourceCode = (compiler, sourceCode) => {
    // Wandbox compiles Java code in prog.java, so a public class with another name fails.
    if (compiler?.startsWith('openjdk-')) {
        return sourceCode.replace(/\bpublic\s+(class\s+\w+)/, '$1');
    }
    return sourceCode;
};

const executeOnWandbox = async (submission, maxRetries = 2) => {
    const payload = {
        compiler: submission.language_id,
        code: prepareSourceCode(submission.language_id, submission.source_code),
        stdin: submission.stdin ?? ''
    };

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios.post(WANDBOX_URL, payload, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 30000
            });
            return response.data;
        } catch (error) {
            const status = error.response?.status;
            const retryable = status === 429 || (status >= 500 && status <= 599);

            if (retryable && attempt < maxRetries) {
                const retryAfter = Number(error.response?.headers?.['retry-after']);
                const delayMs = Number.isFinite(retryAfter) && retryAfter > 0
                    ? Math.min(retryAfter * 1000, 15000)
                    : 3000 * (attempt + 1);
                await waiting(delayMs);
                continue;
            }
            throw error;
        }
    }
};

const mapWandboxResult = (data, expectedOutput) => {
    const exitCode = String(data?.status ?? '1');
    const stdout = data?.program_output ?? '';
    const stderr = data?.program_error ?? '';
    const compileOutput = data?.compiler_error ?? '';
    const fallbackMessage = data?.compiler_message ?? '';

    let statusId = 3;
    let description = 'Accepted';

    if (exitCode !== '0') {
        if (compileOutput.trim()) {
            statusId = 6;
            description = 'Compilation Error';
        } else {
            statusId = 11;
            description = 'Runtime Error (NZEC)';
        }
    } else if (
        expectedOutput !== undefined &&
        normalizeOutput(stdout) !== normalizeOutput(expectedOutput)
    ) {
        statusId = 4;
        description = 'Wrong Answer';
    }

    return {
        stdout,
        stderr: stderr || (statusId === 11 ? fallbackMessage : ''),
        compile_output: compileOutput || (statusId === 6 ? fallbackMessage : ''),
        status_id: statusId,
        status: {
            id: statusId,
            description
        },
        time: null,
        memory: null
    };
};

const submitBatch = async (submissions) => {
    const tokens = [];

    for (let i = 0; i < submissions.length; i++) {
        const submission = submissions[i];
        if (!submission.language_id) {
            throw new Error('Unsupported programming language');
        }
        if (typeof submission.source_code !== 'string' || !submission.source_code.trim()) {
            throw new Error('Source code is required');
        }

        if (i > 0) {
            await waiting(500);
        }

        const data = await executeOnWandbox(submission);
        const mapped = mapWandboxResult(data, submission.expected_output);
        const token = crypto.randomUUID();
        resultStore.set(token, mapped);
        tokens.push({ token });
    }

    return tokens;
};

const submitToken = async (resultToken) => {
    return resultToken.map((token) => {
        const result = resultStore.get(token);
        if (!result) {
            throw new Error(`Submission result not found for token: ${token}`);
        }
        resultStore.delete(token);
        return result;
    });
};

module.exports = { getLanguageById, submitBatch, submitToken };
