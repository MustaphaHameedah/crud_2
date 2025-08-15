const express = require("express");
const app = express();
app.use(express.json());
const PORT = 5000;
const database = require("mysql2");
const { v4: uuid } = require("uuid");

const sql = database.createConnection({
  database: "codewavedatabase",
  user: "root",
  password: "root",
});

sql.connect((error) => {
  if (error) {
    console.log("Unable to connect database because:", error);
  } else {
    console.log("Database connected successfuly");
  }
});

app.post("/createStudentDetail", (req, res) => {
  try {
    const query = `INSERT INTO codewavedatabase.studentdetail(fullName, stack, email)VALUES(?,?,?)`;
    const { fullName, stack, email } = req.body;
    //console.log(query);

    sql.query(query, [fullName, stack, email], (error) => {
      if (error) {
        return res.status(400).json({
          message: "Error",
          error: error,
        });
      } else {
        return res.status(200).json({
          message: "Students details created successfully",
        });
      }
    });
  } catch (error) {
    console.log(error.message);

    return res.status(500).json({
      message: "Error",
      error: error.message,
    });
  }
});

// creating a new student and a score
app.post("/studentAndScore", (req, res) => {
  const { fullName, stack, email, punctuality, assignment } = req.body;
  const student_id = uuid();
  const score_id = uuid();

  const query = `INSERT INTO codewavedatabase.studentdetail(student_id, fullName, stack, email)VALUES(?,?,?,?)`;
  try {
    sql.query(query, [student_id, fullName, stack, email], (error) => {
      if (error) {
        return res.status(400).json({
          message: "Error",
          error: error.message,
        });
      }

      const totalScore = punctuality + assignment;

      const scoresQuery = `INSERT INTO studentscore(score_id, student_id, punctuality, assignment, totalScore)VALUES(?,?,?,?,?)`;
      sql.query(
        scoresQuery,
        [score_id, student_id, punctuality, assignment, totalScore],
        (error, data) => {
          if (error) {
            return res.status(400).json({
              message: "Error",
              error: error.message,
            });
          } else {
            return res.status(200).json({
              message: "Record added successfully",
              data: data,
            });
          }
        }
      );
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error creating student and their score",
      error: error,
    });
  }
});

//Retrieving all students and their scores
app.get("/getAllStudents", (req, res) => {
  const query = `SELECT s.fullName, sc.assignment, sc.punctuality, sc.totalScore  FROM codewavedatabase.studentdetail s JOIN codewavedatabase.studentscore sc ON s.student_id = sc.student_id `;

  sql.query(query, (error, data) => {
    if (error) {
      return res.status(400).json({
        message: "Error",
        error: error.message,
      });
    } else {
      return res.status(200).json({
        message: "Data retrieved successfully",
        data: data,
      });
    }
  });
  try {
  } catch (error) {
    return res.status(500).json({
      message: "Error",
      error: error.message,
    });
  }
});

app.put("/updateStack/:student_id", (req, res) => {
  try {
    const query = `SELECT FROM codewavedatabase.studentdetail SET stack = ? WHERE student_id = ?`;
    sql.query(query, [req.body.stack], (error, data) => {
      if (error) {
        return res.status(400).json({
          message: "Error",
          error: `Can't update student's stack because: ${error}`,
        });
      } else {
        return res.status(200).json({
          message: "Student stack updated successfully",
          data: data,
        });
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating student's stack",
    });
  }
});

//delete a student and their score
app.delete("/deleteArecord/:student_id", (req, res) => {
  const { student_id } = req.params;
  const query = `DELETE FROM codewavedatabase.studentdetail WHERE student_id = ${student_id} `;
  sql.query(query, (error, data) => {
    if (error) {
      return res.status(400).json({
        message: "Error",
        error: error.message,
      });
    } else {
      return res.status(200).json({
        message: "record deleted successfully",
        data: data,
      });
    }
  });
  try {
  } catch (error) {
    return res.status(500).json({
      message: "Error",
      error: error.message,
    });
  }
});

// to get all students and their scores and show NULL where no score exists)
app.get("/getAllstudentsWithLeftJoin", (req, res) => {
  try {
    const query = `SELECT studentsdetail.fullName, studentscore.totalScore FROM  codewavedatabase.studentdetail LEFT JOIN codewavedatabase.studentscore ON studentdetail.student_id =  ?`;
    sql.query(query, (error, data) => {
      if (error) {
        return res.status(400).json({
          message: "Error",
          error: error.message,
        });
      } else {
        return res.status(200).json({
          message: "Successful",
          data: data,
        });
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error",
      error: error.message,
    });
  }
});

app.get("/getAllstudentsWithRightJoin", (req, res) => {
  try {
    const query = `SELECT studentscore.totalScore, studentdetail.fullName FROM codewavedatabase.studentdetail RIGHT JOIN codewavedatabase.studentscore ON studentdetail.student_id = ?`;
    sql.query(query, (error, data) => {
      if (error) {
        return res.status(400).json({
          message: "Error",
          Error: error.message,
        });
      } else {
        return res.status(200).json({
          message: "Successfull",
          data: data,
        });
      }
    });
  } catch (error) {
    return res.status(200).json({
      message: "Successful",
      data: data,
    });
  }
});
app.listen(PORT, () => {
  console.log(`Server is listening to port ${PORT}`);
});
