const express = require("express");
const app = express();
const path = require("path");
const fs = require("fs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

const DB_FILE = "data.json";

// ادمین
const ADMIN_USER = "admin";
let ADMIN_PASS = "1234";

let loggedIn = false;

// خواندن دیتا
function loadData() {
  if (!fs.existsSync(DB_FILE)) return [];
  return JSON.parse(fs.readFileSync(DB_FILE));
}

// ذخیره دیتا
function saveData(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

let registrations = loadData();

// صفحه اصلی
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

// ثبت‌نام
app.post("/register", (req, res) => {
  registrations.push(req.body);
  saveData(registrations);
  res.send("ثبت‌نام موفق ✔️");
});

// لاگین ادمین
app.post("/login", (req, res) => {
  const { user, pass } = req.body;

  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    loggedIn = true;
    return res.redirect("/admin");
  }

  res.send("❌ رمز اشتباهه");
});

// پنل مدیریت حرفه‌ای
app.get("/admin", (req, res) => {

  if (!loggedIn) {
    return res.send(`
      <body style="background:#000;color:white;text-align:center;font-family:sans-serif;padding-top:100px">
        <h2>⚽ ورود ادمین</h2>
        <form method="POST" action="/login">
          <input name="user" placeholder="Username" style="padding:10px"><br><br>
          <input name="pass" type="password" placeholder="Password" style="padding:10px"><br><br>
          <button style="padding:10px 20px">ورود</button>
        </form>
      </body>
    `);
  }

  let html = `
  <html lang="fa">
  <head>
  <meta charset="UTF-8">
  <title>پنل هور اسپور</title>

  <style>
    body{
      margin:0;
      font-family:sans-serif;
      background: radial-gradient(circle,#111,#000);
      color:white;
    }

    h1{
      text-align:center;
      color:yellow;
      margin:20px;
    }

    input{
      width:90%;
      display:block;
      margin:10px auto;
      padding:10px;
      border-radius:10px;
      border:none;
    }

    table{
      width:95%;
      margin:auto;
      border-collapse:collapse;
      background:rgba(255,255,255,0.03);
      border-radius:10px;
      overflow:hidden;
    }

    th{
      background:yellow;
      color:black;
      padding:10px;
    }

    td{
      text-align:center;
      padding:10px;
      border-bottom:1px solid #333;
    }

    tr:hover{
      background:rgba(255,255,255,0.08);
    }

    .stats{
      text-align:center;
      margin:10px;
      color:lightgreen;
    }
  </style>

  </head>
  <body>

<div style="text-align:center;margin-top:30px">
  <h3>🔐 تغییر رمز ادمین</h3>

  <form method="POST" action="/change-password">
    <input name="oldPass" placeholder="رمز فعلی"><br><br>
    <input name="newPass" placeholder="رمز جدید"><br><br>
    <button>تغییر رمز</button>
  </form>
</div>

  <h1>⚽ پنل مدیریت هور اسپور</h1>

  <div class="stats">
    تعداد ثبت‌نام: ${registrations.length}
  </div>

  <input id="search" placeholder="جستجو بازیکن..." onkeyup="searchTable()">

  <table id="table">
  <tr>
    <th>نام</th>
    <th>نام پدر</th>
    <th>کد ملی</th>
    <th>سن</th>
    <th>شماره</th>
    <th>پست</th>
  </tr>
  `;

  registrations.forEach(r => {
    html += `
    <tr>
      <td>${r.name || ""}</td>
      <td>${r.fatherName || ""}</td>
      <td>${r.nationalId || ""}</td>
      <td>${r.age || ""}</td>
      <td>${r.phone || ""}</td>
      <td>${r.position || ""}</td>
    </tr>
    `;
  });

  html += `
  </table>

  <script>
  function searchTable(){
    let input = document.getElementById("search").value.toLowerCase();
    let rows = document.querySelectorAll("#table tr");

    rows.forEach((row,index)=>{
      if(index===0) return;
      row.style.display = row.innerText.toLowerCase().includes(input) ? "" : "none";
    });
  }
  </script>

  </body>
  </html>
  `;

  res.send(html);
});

// حذف (اختیاری ولی فعال)
app.post("/delete/:id", (req, res) => {
  registrations.splice(req.params.id, 1);
  saveData(registrations);
  res.redirect("/admin");
});

// سرور
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});

app.post("/change-password", (req, res) => {
  const { oldPass, newPass } = req.body;

  if (oldPass !== ADMIN_PASS) {
    return res.send("❌ رمز فعلی اشتباه است");
  }

  ADMIN_PASS = newPass;
  res.send("✅ رمز با موفقیت تغییر کرد");
});
