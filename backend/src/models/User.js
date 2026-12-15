import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema  = new mongoose.Schema({
     name:{
        type:String,
        required:[true,'Please Enter you name'],
        trim:true,
     },
     email:{
        type:String,
        required:[true,'Please enter an email'],
        unique:true,
        lowercase:true,
        trim:true,
        match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
     },
     password:{
        type:String,
        required:[true,'Please enter a password'],
        minlength:[6,'Password must be at least 6 characters'],
     },
     role:{
        type:String,
        enum:['user','admin'],
        default:'user',
     },
     phone:{
        type:String,
        default:''
     },
     avatar:{
        type:String,
        default:''
     },
     wishlist:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
     }],
    
},
{
    timestamps:true,
}

);

userSchema.pre('save',async function (){

    if(!this.isModified('password')){
        return ;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword){
    return await bcrypt.compare(enteredPassword,this.password);
};

export default mongoose.model('User', userSchema);
