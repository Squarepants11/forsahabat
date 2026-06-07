const express = require("express");
const mariadb = require("mariadb");
const bodyParser = require("body-parser");
const cors = require("cors");
const session = require("express-session");
const PDFDocument = require("pdfkit");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));
app.use(session({
    secret: "forsahabat_secret",
    resave: false,
    saveUninitialized: false
}));

const pool = mariadb.createPool({
    host: "localhost",
    user: "rifqi",
    password: "Rifqi@2026_DB!",
    database: "forsahabat",
    connectionLimit: 5
});

pool.getConnection()
.then(conn => {
    console.log("MariaDB terhubung!");
    conn.release();
})
.catch(err => {
    console.log("Gagal konek database!");
    console.log(err);
});

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    let conn;

    try {

        conn = await pool.getConnection();

        const rows = await conn.query(
            "SELECT * FROM admin WHERE username=? AND password=?",
            [username, password]
        );

        if(rows.length > 0){

            req.session.admin = username;

            res.json({
                status: "success",
                message: "Login berhasil"
            });

        } else {

            res.json({
                status: "error",
                message: "Username atau password salah"
            });

        }

    } catch(err){

        console.log(err);

        res.status(500).json({
            status:"error"
        });

    } finally {

        if(conn) conn.release();

    }

});

app.post("/daftar", async (req, res) => {

    const {
        nama,
        kelas,
        jurusan,
        whatsapp,
        alamat,
        keahlian,
        alasan
    } = req.body;

    let conn;

    try {

        conn = await pool.getConnection();

        const result = await conn.query(
            `INSERT INTO pendaftar
            (
                nama,
                kelas,
                jurusan,
                whatsapp,
                alamat,
                keahlian,
                alasan
            )
            VALUES (?,?,?,?,?,?,?)`,
            [
                nama,
                kelas,
                jurusan,
                whatsapp,
                alamat,
                keahlian,
                alasan
            ]
        );

        res.json({
            status: "success",
            message: "Data berhasil disimpan",
            id: Number(result.insertId)
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            status: "error"
        });

    } finally {

        if (conn) conn.release();

    }

});

app.get("/pendaftar", async (req, res) => {

    let conn;

    try {

        conn = await pool.getConnection();

        const rows =
        await conn.query(
            "SELECT * FROM pendaftar"
        );

        res.json(rows);

    } catch(err){

        console.log(err);

        res.status(500).json({
            status:"error"
        });

    } finally {

        if(conn) conn.release();

    }

});

app.put("/terima/:id", async (req,res)=>{

    let conn;

    try{

        conn = await pool.getConnection();

        await conn.query(
            "UPDATE pendaftar SET status='Diterima' WHERE id=?",
            [req.params.id]
        );

        res.json({
            status:"success"
        });

    }finally{

        if(conn) conn.release();

    }

});

app.put("/tolak/:id", async (req,res)=>{

    let conn;

    try{

        conn = await pool.getConnection();

        await conn.query(
            "UPDATE pendaftar SET status='Ditolak' WHERE id=?",
            [req.params.id]
        );

        res.json({
            status:"success"
        });

    }finally{

        if(conn) conn.release();

    }

});

app.delete("/hapus/:id", async (req,res)=>{

    let conn;

    try{

        conn = await pool.getConnection();

        await conn.query(
            "DELETE FROM pendaftar WHERE id=?",
            [req.params.id]
        );

        res.json({
            status:"success"
        });

    }finally{

        if(conn) conn.release();

    }

});

app.get("/pdf/:id", async (req,res)=>{

    let conn;

    try{

        conn = await pool.getConnection();

        const rows = await conn.query(
            "SELECT * FROM pendaftar WHERE id=?",
            [req.params.id]
        );

        if(rows.length === 0){
            return res.send("Data tidak ditemukan");
        }

        const data = rows[0];

        const doc = new PDFDocument();

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename=Pendaftaran-${data.nama}.pdf`
        );

        doc.pipe(res);

        doc.fontSize(20)
        .text("FORSAHABAT WEB DEVELOPMENT");

        doc.moveDown();

        doc.fontSize(14)
        .text("FORM PENDAFTARAN ANGGOTA");

        doc.moveDown();

        doc.text(`Nama : ${data.nama}`);
        doc.text(`Kelas : ${data.kelas}`);
        doc.text(`Jurusan : ${data.jurusan}`);
        doc.text(`WhatsApp : ${data.whatsapp}`);
        doc.text(`Alamat : ${data.alamat}`);
        doc.text(`Keahlian : ${data.keahlian}`);
        doc.text(`Alasan : ${data.alasan}`);

        doc.moveDown();
        doc.moveDown();

        doc.text(
            "Tanda Tangan Pendaftar"
        );

        doc.moveDown();
        doc.moveDown();

        doc.text(
            "(____________________)"
        );

        doc.end();

    }catch(err){

        console.log(err);

        res.status(500).send("Error");

    }finally{

        if(conn) conn.release();

    }

});

app.get("/cek-login", (req, res) => {

    if(req.session.admin){

        res.json({
            login: true
        });

    }else{

        res.json({
            login: false
        });

    }

});

app.get("/logout", (req, res) => {

    req.session.destroy(() => {

        res.json({
            status: "success"
        });

    });

});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log("Server jalan di port " + PORT);
});
