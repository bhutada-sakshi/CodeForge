const  Problem = require('../models/problem.js');
const Submission = require('../models/submission.js');
const {submitBatch,getLanguageById,submitToken} = require('../utils/problemUtility.js');


const submitCode = async (req,res)=>{
    //id 
    try {
        const userId = req.result._id;
        const problemId = req.params.id;

        const{code,language} = req.body;

        if(!userId||!code||!language){
            return res.status(400).send("Some field is Missing");
        }

        // fetch problem fromm database 

        const problem = await Problem.findById(problemId);
        // console.log("Problem:", problem);
        // console.log("Hidden Test Cases:", problem?.hiddenTestCases);

        //testcases(hidden)

        //kya apne submission store kar du phela.....

        const submittedResult = await Submission.create({
            userId,
            problemId,
            code,
            language,
            status:'pending',
            testCasesTotal:problem.hiddenTestCases.length
        });

        // wandbox ko code submit krna hai 
        const languageId = getLanguageById(language);
        const submissions = problem.hiddenTestCases.map((testcase)=>({
                source_code:code,
                language_id: languageId,
                stdin: testcase.input,
                expected_output: testcase.output
            })); 

        const submitResult = await submitBatch(submissions);   

        const resultToken = submitResult.map((value)=>value.token);
        
        const testResult = await submitToken(resultToken);

        //submittedResult ko update karo

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = 'accepted';
    let errorMessage = null;


    for(const test of testResult){

        if(test.status_id==3){
           testCasesPassed++;
           const executionTime = Number(test.time) || 0;
           runtime += executionTime;
           memory = Math.max(memory,test.memory);
        }
        else{
          if(test.status_id==4){
            status = 'error'
            errorMessage = test.stderr
          }
          else{
            status = 'wrong'
            errorMessage = test.stderr
          }
        }
    }


    // Store the result in Database in Submission
    submittedResult.status   = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();

    //req.result = user ki information hai 
    //Problem Id ko insert karega userschema ke problem solved mai if it not presenr 
    if(!req.result.problemSolved.includes(problem)){
        req.result.problemSolved.push(problemId);
        await req.result.save();
    }
     
    res.status(201).send(submittedResult);


    }
    catch (err) {
        res.status(500).send("Internal Server Error "+ err);
    }
}

const runCode = async(req,res)=>{

    try {
        const userId = req.result._id;
        const problemId = req.params.id;

        const{code,language} = req.body;

        if(!userId||!code||!language){
            return res.status(400).send("Some field is Missing");
        }

        // fetch problem fromm database 

        const problem = await Problem.findById(problemId);
        // console.log("Problem:", problem);
        // console.log("Hidden Test Cases:", problem?.hiddenTestCases);

        //testcases(hidden)

        // wandbox ko code submit krna hai 
        const languageId = getLanguageById(language);
        const submissions = problem.visibleTestCases.map((testcase)=>({
                source_code:code,
                language_id: languageId,
                stdin: testcase.input,
                expected_output: testcase.output
            })); 

        const submitResult = await submitBatch(submissions);   

        const resultToken = submitResult.map((value)=>value.token);
        
        const testResult = await submitToken(resultToken);
     
        res.status(201).send(testResult);


    }
    catch (err) {
        res.status(500).send("Internal Server Error "+ err);
    }
}



module.exports = {submitCode,runCode};