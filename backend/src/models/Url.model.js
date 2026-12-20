import mongoose from "mongoose"

const urlSchema = new mongoose.Schema({

    fullUrl:{
        type:String,
        required:true,
        trim:true,
    },
    shortCode:{
        type:String,
        required:true,
        unique:true,
        index:true,
        trim:true,
    },
    clicks:{
        type:Number,
        default:0,
    },
    isCustom:{
        type:Boolean,
        default:false,
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        default:null,
        
    },
    expiresAt: {
    type: Date,
},
},
{timestamps:true})


urlSchema.index({ user: 1, createdAt: -1 });
// expireAfterSeconds: 0 means "delete when the date in expiresAt arrives".
// Documents without expiresAt (all user-owned links) are never touched.
urlSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

urlSchema.set("toJSON",{
    transform:(doc,ret)=>{
        delete ret.__v;
        return ret;
    }
})


const urlModel = mongoose.model('Url',urlSchema)


export default urlModel