const validator = require('validator');
const validate = (data)=>{

const mandatoryField = ['firstName','emailId','password'];

const IsAllowed = mandatoryField.every((k)=> Object.keys(data).includes(k));
//Object.keys(data) => json formate se jo data(key value k formate mai) aaya hai us data k value ko array mai convert krta hai

if(!IsAllowed)
    throw new Error(" Some Field Missing ");

if(!validator.isEmail(data.emailId))
    throw new Error("Invalid Email");

if(!validator.isStrongPassword(data.password))
    throw new Error("Weak Password")

}

module.exports = validate;