const {getLanguageById,submitBatch,submitToken} = require('../utils/problemUtility.js');
const Problem = require('../models/problem.js');
const Submission = require('../models/submission.js');

const createProblem = async (req,res)=>{

    const{title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution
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

const updateProblem = async(req,res)=>{
    const {id} = req.params;
    const{title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution,problemCreator
    } = req.body;

    try{

        if (!id){
            return res.staus(400).send("Inavalid Id Field");
        }

        const DsaProblem =await Problem.findById(id);
        if(!DsaProblem)
        {
            return res.status(400).send("ID is not present in sever");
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

        const newProblem =  await Problem.findByIdAndUpdate(id ,{...req.body}, {runValidators:true , new:true});

        res.status(200).send(newProblem);
    }
    catch(err){
        res.status(500).send("Error:"+err);
    }
}

const deleteProblem = async(req,res)=>{

    const{id} = req.params;

    try {
        
        if(!id)
            return res.status(400).send("Id is Missing");

        const deleteProblem = await Problem.findByIdAndDelete(id);

        if(!deleteProblem)
            return res.status(400).send("Problem is Missing");

        res.status(200).send("Succesfully Deleted");
    }
    catch (err) {
        res.status(500).send("Error:"+err);
    }
}

const getProblemById = async(req,res)=>{

    const {id} = req.params;

    try {
        if(!id)
            return res.status(400).send("Id is Missing");

        const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode');
        if(!getProblem)
            return res.status(400).send("Problem is Missing");

        res.status(200).send(getProblem);
    } 
    catch (error) {
        res.status(500).send("Error:"+error.message);
    }
}

const getAllProblem = async(req,res)=>{

    try {
    
        const getProblem = await Problem.find({}).select('_id title difficulty tags');;

        if(!getProblem)
            return res.status(400).send("Problems is Missing");

        res.status(200).send(getProblem);
    } 
    catch (error) {
        res.status(500).send("Error:"+error.message);
    }
}

const solvedAllProblembyUser = async(req,res)=>{

    try{

        const userId = req.result._id;

        const user = await User.findById(userId).populate({
            path:"problemSolved",
            select:"_id title difficulty tags"
        });

        res.status(200).send(user.problemSolved);

    }
    catch(err){
    }
}

const submittedProblem = async (req,res) => {
    try{
        const userId = req.result._id;
        const problemId = req.params.pid;

        const ans = Submission.find({userId,problemId});

        res.staus(200).send(ans);

        if(ans.length==0)
            res.status(200).send("No submission");
    }
    catch(err){
        res.status(500).send("Intenal Server Error");
    }
}




module.exports = {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem};

