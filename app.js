const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const User = require("./models/User");
const Task = require("./models/Task");

const app = express();

app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");


// CONNECT MONGODB

mongoose.connect("mongodb://127.0.0.1:27017/todo_db")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));


// CREATE DEFAULT USER

app.get("/create-user", async (req, res) => {

    const existingUser = await User.findOne({ username: "admin" });

    if (existingUser)
        return res.send("User already exists");

    const hashedPassword = await bcrypt.hash("123456", 10);

    const user = new User({

        username: "admin",
        password: hashedPassword,
        fullName: "Nguyễn Văn A"

    });

    await user.save();

    res.send("User created");

});


// HOME PAGE

app.get("/", async (req, res) => {

    const tasks = await Task.find().populate("user");

    res.render("index", { tasks });

});


// ADD TASK

app.post("/add-task", async (req, res) => {

    const user = await User.findOne({ username: "admin" });

    if (!user)
        return res.send("Please create user first");

    const task = new Task({

        title: req.body.title,
        user: user._id

    });

    await task.save();

    res.redirect("/");

});


// DONE TASK

app.post("/done-task/:id", async (req, res) => {

    await Task.findByIdAndUpdate(

        req.params.id,

        {
            isDone: true,
            doneAt: new Date()
        }

    );

    res.redirect("/");

});


// DELETE TASK

app.post("/delete-task/:id", async (req, res) => {

    await Task.findByIdAndDelete(req.params.id);

    res.redirect("/");

});


// GET ALL TASKS API

app.get("/tasks", async (req, res) => {

    const tasks = await Task.find().populate("user");

    res.json(tasks);

});


// START SERVER

app.listen(3000, () => {

    console.log("Server running at http://localhost:3000");

});
