import express from 'express'
import dotenv from 'dotenv'
import connectDB from './src/config/config.js'

dotenv.config('./.env')

const app = express()

app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())


app.use('/api/user',user_routes)



app.listen(3000, async()=>{
    await connectDB()
    console.log("server is running on port 3000")
})