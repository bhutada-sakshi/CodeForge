const {getLanguageById,submitBatch,submitToken} = require('../utils/problemUtility.js');
const Problem = require('../models/problem.js');

const createProblem = async (req,res)=>{

    const{title,description,difficulity,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution,problemCreator
    } = req.body;

    try{
        if(!Array.isArray(referenceSolution) || referenceSolution.length === 0){
            return res.status(400).send("Error: referenceSolution must be a non-empty array");
        }

        if(!Array.isArray(visibleTestCases) || visibleTestCases.length === 0){
            return res.status(400).send("Error: visibleTestCases must be a non-empty array");
        }

        for(const tc of visibleTestCases){
            if(!tc || typeof tc.input !== 'string' || typeof tc.output !== 'string'){
                return res.status(400).send("Error: Each visible test case must have string input and output");
            }
        }

        for(const {language,completeCode} of referenceSolution){

            if(!language || typeof completeCode !== 'string' || !completeCode.trim()){
                return res.status(400).send("Error: Each referenceSolution must include language and completeCode");
            }

            //source_code:
            //language_id:
            //stdin:
            //expectedOutput:

            const languageId = getLanguageById(language);

            if(!languageId){
                return res.status(400).send("Error: Unsupported language " + language);
            }

            //creating fetch submission
            const submissions = visibleTestCases.map((testcase)=>({
                source_code:completeCode,
                language_id: languageId,
                stdin: testcase.input,
                expected_output: testcase.output
            })); 


            const submitResult = await submitBatch(submissions);
            // console.log(submitResult);

            const resultToken = submitResult.map((value)=>value.token)

            //["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]

            const testResult = await submitToken(resultToken);

            // console.log(testResult);

            for(const test of testResult){
                if(test.status_id!=3){
                    return res.status(400).json({
            message: test.status?.description,
            status: test.status?.id,
            compile_output: test.compile_output,
            stderr: test.stderr,
            time: test.time,
            memory: test.memory
        });

                }
            }
        }


        //We can store it in our DB

        const userProblem = await Problem.create({
            ...req.body,
            problemCreator: req.result._id
        });

        return res.status(201).send("Problem Saved sucessfully");

    }

    catch(err){
        console.log("Create Problem Error:", err);
        res.status(400).send("Error:"+err.message);
    }
}

module.exports = createProblem;

