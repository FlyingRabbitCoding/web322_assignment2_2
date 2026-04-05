/* 
// Assignment 01 - pictures
Class:  WEB322
Author:  billie wu
Student number:  134561232
*/


const HTTP_PORT = process.env.PORT || 3000;
const express = require('express');
const exphbs = require('express-handlebars');
const path = require('path');
const linebyline = require('linebyline');
const fs = require("fs");
const clientSession = require("client-sessions");

const app = express();
let images = [];
let users = {};

const strRandom = "weather is good ";

app.engine('hbs', exphbs.engine({
    extname: '.hbs',
    defaultLayout: false
}));

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));


app.use(clientSession({
    cookieName: "MySession",
    secret: strRandom,
    duration: 1 * 60 * 1000,
    activeDuration: 1 * 60 * 1000,
    httpOnly: true,
    secure: false,     
    ephemeral: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function checkL(req, res, next) {
    if (!req.MySession.user || req.MySession.user === "Unknown") {
        res.redirect("/");
    } else {
        next();
    }
}

function loadUsers() {
    const data = fs.readFileSync(path.join(__dirname, "user.json"), "utf8");
    users = JSON.parse(data);
}

function loadImageList(callback) {

    images = [];

    const rl = linebyline(path.join(__dirname, "imagelist.txt"));

    rl.on("line", (line) => {

        const trimmed = line.trim();

        if (trimmed.length > 0) {
            images.push({
                file: trimmed,
                label: path.parse(trimmed).name
            });
        }
    });

    rl.on("end", () => {
        console.log("Images loaded:", images.length);
        callback();
    });
}


app.get("/", (req, res) => {

    req.MySession.user = "Unknown";

    res.render("login", {
        data: {
            usernamefromcookie: "TBD",
            usernamefromtextbox: "TBD"
        }
    });
});


app.post("/login", (req, res) => {

    const email = req.body.username1;
    const password = req.body.password1;

    if (users.hasOwnProperty(email)) {

        if (users[email] === password) {

            req.MySession.user = email;

            return res.redirect("/pictures");

        } else {
          
            return res.render("login", {
                data: { lblMessage: "Invalid password" }
            });
        }

    } else {

        return res.render("login", {
            data: { lblMessage: "Not a registered username" }
        });
    }

});

app.get("/pictures", checkL, (req, res) => {

    res.render("pictures", {
        data: { username: req.MySession.user },
        images: images,
        displayImage: "/images2/goofy.jpg"
    });

});

app.post("/pictures", checkL, (req, res) => {

    console.log("Selected image:", req.body.option);
    const choice = (req.body && req.body.option) ? req.body.option : "goofy.jpg";
    res.render("pictures", {
        data: { username: req.MySession.user },
        images: images,
        displayImage: "/images2/" + choice
    });

});

app.use((req, res) => {
    res.status(404).send("Page Not Found");
});

loadUsers();

loadImageList(() => {

    app.listen(HTTP_PORT, () => {
        console.log(`Server running: http://localhost:${HTTP_PORT}`);
    });

});