const User = require("../models/user");
const validate = require("../utils/validators");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const redisClient = require("../config/redis");
const Submission = require("../models/submission");


const register = async (req,res)=>{
    try{

        //validate the data 
        validate(req.body);

         const{firstName,emailId,password} = req.body;

         req.body.password = await bcrypt.hash(password, 10);

        req.body.role = 'user';

        const user = await User.create(req.body);
        const token = jwt.sign({_id:user._id , emailId:emailId , role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).send("User Register sucessfully");
    }
    catch(err){
        res.status(400).send("Error:"+err.message);
    }
}


const login = async(req,res)=>{
    try{
        const{emailId,password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        if (!user)
            throw new Error("Invalid Credentials");

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        const token = jwt.sign({_id:user._id , emailId:emailId , role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(200).send("Logged In Successfully");
    }
    catch(err){
        res.status(400).send("Error:"+err.message);
    }
}


const logout = async(req,res)=>{

    try{

        const {token} = req.cookies;

        const payload = jwt.decode(token);

        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);
        //Token add kar dunga redis ke blocklist 
        //cookies ko clr kr dena 

        res.cookie("token",null,{expires:new Date(Date.now())});
        res.send("Logged Out Succesfully");

    }
    catch(err){
        res.status(503).send("Error"+err);
    }
}


const adminRegister = async(req,res)=>{
    try{

        //validate the data 
        validate(req.body);

         const{firstName,emailId,password} = req.body;

         req.body.password = await bcrypt.hash(password, 10);

        const user = await User.create(req.body);
        const token = jwt.sign({_id:user._id , emailId:emailId , role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).send("User Register sucessfully");
    }
    catch(err){
        res.status(400).send("Error:"+err.message);
    }
}

const deleteProfile = async(req,res)=>{
    try{
        const userId = req.result._id;

        //userSchema delete
        await User.findByIdAndDelete(userId);

        //submission bhi delete
        Submission.deleteMany({userId});

        res.status(200).send("Deleted Sucessfully"); 
    }
    catch(err){

        res.status(500).send("Internal Server Error");
    }
}



module.exports = { register,login,logout,adminRegister,deleteProfile};