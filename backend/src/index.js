const express = require('express')
const path = require('path');
const app = express();
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const main =  require('./config/db')
const cookieParser =  require('cookie-parser');
const authRouter = require('./routes/userAuth');
const redisClient = require('./config/redis');
const problemRouter = require('./routes/problemCreator.js');
const submitRouter = require('./routes/submit.js')



app.use(express.json());
app.use(cookieParser());

app.use('/user',authRouter);
app.use('/problem',problemRouter);
app.use('/submission',submitRouter);

const InitalizeConnection = async ()=>{
    
    try{
        await Promise.all([main(),redisClient.connect()]);
        console.log("DB connected");
         //console.log("Redis Connected Successfully");

        app.listen(process.env.PORT, ()=>{
        console.log("Server listening at port number: "+ process.env.PORT);
        })
    }
    catch(err){
        console.log("Error Occurred: "+err);
    }
}

InitalizeConnection();
