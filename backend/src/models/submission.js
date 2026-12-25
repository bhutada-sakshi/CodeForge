const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const submissionSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref:'user'
    },
    problemId:{
        type: Schema.Types.ObjectId,
        ref: 'problem',
        required:true 
    },
    code: {
        type: String,
        required:true
    },
    language: {
        type: String,
       required:true,
       enum: ['javascript','c','c++','java','python','typescript']
    },
    status: {
        type: String,
        enum :['pending','accepted','wrong','error'],
        default: 'pending'
    },
    runtime:{
        type: Number, //millisecond
        default: 0
    },
    memory: {
        type: String, //kB
        default: ''
    },
    testCasesPassed: {
        type: Number,
        default: 0
    },
    testCasesTotal: {
        type: Number,
        default: 0
    }
},{
    timestamps: true 
});


submissionSchema.index({userId:1 , problemId:1});
//learn b+ tree index indexing in backend

const Submission = mongoose.model('submission',submissionSchema);

module.exports = Submission;