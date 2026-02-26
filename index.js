import express from "express";
import axios from "axios";
import bodyParser from "body-parser";
import 'dotenv/config';
import pg from "pg";
import methodOverride from "method-override";

const app = express();
const port = 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

//DATABASECONNECTION $$$
const db = new pg.Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.PORT,
});
db.connect();


//LANDINGPAGE $$$

app.get("/", async (req,res)=>{
res.render("index");
});
app.get("/index", async (req,res)=>{
res.render("index");

});


//WATCHEDMOVIES $$$$

app.get("/create",async (req,res)=>{
res.render("create", {movie:null});
});
app.post("/watched", async (req, res) => {
  const { title, rating, content } = req.body;

  // Fetch poster from API
  const response = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster = response.data.Poster;

  // Save to DB
  await db.query(
    "INSERT INTO watched(title, rating, content, poster) VALUES($1,$2,$3,$4)",
    [title, rating, content, poster]
  );

  res.redirect("/watched");
});
app.get("/watched/:id/edit", async (req, res) => {
  const result = await db.query(
    "SELECT * FROM watched WHERE id = $1",
    [req.params.id]
  );
 const movie = result.rows[0];

  res.render("create", { movie });
  
});
app.put("/watched/:id", async (req, res) => {
  const { title, rating, content } = req.body;

  const apiRes = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster =
    apiRes.data.Poster === "N/A"
      ? "/images/no-poster.png"
      : apiRes.data.Poster;

  await db.query(
    "UPDATE watched SET title=$1, rating=$2, content=$3, poster=$4 WHERE id=$5",
    [title, rating, content, poster, req.params.id]
  );

  res.redirect("/watched");
});
app.get("/watched", async(req,res)=>{

  try {
    const result = await db.query("SELECT * FROM watched");
    res.render("watched", { movies: result.rows });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});
app.delete("/watched/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM watched WHERE id = $1",
      [req.params.id]
    );

    res.redirect("/watched");
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

//WATCHEDSERIES $$$$

app.get("/watcheds", async(req,res)=>{

  try {
    const result = await db.query("SELECT * FROM watcheds");
    res.render("watcheds", { series: result.rows });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

app.get("/cseries",async (req,res)=>{
res.render("cseries", {series:null});
});
app.post("/watcheds", async (req, res) => {
  const { title, rating, content } = req.body;

  // Fetch poster from API
  const response = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster = response.data.Poster;

  // Save to DB
  await db.query(
    "INSERT INTO watcheds(title, rating, content, poster) VALUES($1,$2,$3,$4)",
    [title, rating, content, poster]
  );

  res.redirect("/watcheds");
});
app.get("/watcheds/:id/edit", async (req, res) => {
  const result = await db.query(
    "SELECT * FROM watcheds WHERE id = $1",
    [req.params.id]
  );
 const series = result.rows[0];

  res.render("cseries", { series });
 
});
app.put("/watcheds/:id", async (req, res) => {
  const { title, rating, content } = req.body;

  const apiRes = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster =
    apiRes.data.Poster === "N/A"
      ? "/images/no-poster.png"
      : apiRes.data.Poster;

  await db.query(
    "UPDATE watcheds SET title=$1, rating=$2, content=$3, poster=$4 WHERE id=$5",
    [title, rating, content, poster, req.params.id]
  );

  res.redirect("/watcheds");
});

app.delete("/watcheds/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM watcheds WHERE id = $1",
      [req.params.id]
    );

    res.redirect("/watcheds");
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});



// WATCHLISTMOVIES $$$

app.get("/watchlist", async(req,res)=>{
 try {
    const result = await db.query("SELECT * FROM watchlist");
    res.render("watchlist", {listm : result.rows });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});


app.post("/watchlist", async (req, res) => {
  const { title } = req.body;

  // Fetch poster from API
  const response = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster = response.data.Poster;

  // Save to DB
  await db.query(
    "INSERT INTO watchlist(title,poster) VALUES($1,$2)",
    [title, poster]
  );

  res.redirect("/watchlist");
});

app.get("/watchlist/:id/edit", async (req, res) => {
  const result = await db.query(
    "SELECT * FROM watchlist WHERE id = $1",
    [req.params.id]
  );
 const listm = result.rows[0];

  res.render("cwatchlist", { listm });
 
});



app.put("/watchlist/:id", async (req, res) => {
  const { title} = req.body;
      const apiRes = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster =
    apiRes.data.Poster === "N/A"
      ? "/images/no-poster.png"
      : apiRes.data.Poster;
  await db.query(
    "UPDATE watchlist SET title=$1, poster=$2 WHERE id=$3",
    [title, poster, req.params.id]
  );

  res.redirect("/watchlist");
});


app.delete("/watchlist/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM watchlist WHERE id = $1",
      [req.params.id]
    );

    res.redirect("/watchlist");
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

app.get("/cwatchlist", async(req,res)=>{
  res.render("cwatchlist",{ listm:null});
});


// WATCHEDLISTSERIES $$$$

app.get("/watchlists", async(req,res)=>{
 try {
    const result = await db.query("SELECT * FROM watchlists");
    res.render("watchlists", {lists : result.rows });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});


app.post("/watchlists", async (req, res) => {
  const { title } = req.body;

  // Fetch poster from API
  const response = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster = response.data.Poster;

  // Save to DB
  await db.query(
    "INSERT INTO watchlists(title,poster) VALUES($1,$2)",
    [title, poster]
  );

  res.redirect("/watchlists");
});

app.get("/watchlists/:id/edit", async (req, res) => {
  const result = await db.query(
    "SELECT * FROM watchlists WHERE id = $1",
    [req.params.id]
  );
 const lists = result.rows[0];

  res.render("cwatchlists", { lists });

});



app.put("/watchlists/:id", async (req, res) => {
  const { title} = req.body;
      const apiRes = await axios.get(
    `http://www.omdbapi.com/?t=${title}&apikey=${process.env.API_KEY}`
  );

  const poster =
    apiRes.data.Poster === "N/A"
      ? "/images/no-poster.png"
      : apiRes.data.Poster;
  await db.query(
    "UPDATE watchlists SET title=$1, poster=$2 WHERE id=$3",
    [title, poster, req.params.id]
  );

  res.redirect("/watchlists");
});


app.delete("/watchlists/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM watchlists WHERE id = $1",
      [req.params.id]
    );

    res.redirect("/watchlists");
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

app.get("/cwatchlists", async(req,res)=>{
  res.render("cwatchlists",{ lists:null});
});







app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
