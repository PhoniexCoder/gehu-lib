-- Create indexes for better performance
-- Students collection
db.students.createIndex({ "email": 1 }, { unique: true })
db.students.createIndex({ "studentId": 1 }, { unique: true })

-- Books collection
db.books.createIndex({ "isbn": 1 }, { unique: true })
db.books.createIndex({ "title": "text", "author": "text" })

-- Issued books collection
db.issued_books.createIndex({ "studentId": 1, "status": 1 })
db.issued_books.createIndex({ "bookId": 1 })
db.issued_books.createIndex({ "isbn": 1 })
db.issued_books.createIndex({ "dueDate": 1 })

-- Sample books data
db.books.insertMany([
  {
    "isbn": "9780134685991",
    "title": "Effective Java",
    "author": "Joshua Bloch",
    "publisher": "Addison-Wesley Professional",
    "publishedYear": 2017,
    "description": "The definitive guide to Java programming language best practices.",
    "totalCopies": 5,
    "availableCopies": 5,
    "createdAt": new Date(),
    "updatedAt": new Date()
  },
  {
    "isbn": "9781449331818",
    "title": "Learning React",
    "author": "Alex Banks, Eve Porcello",
    "publisher": "O'Reilly Media",
    "publishedYear": 2020,
    "description": "A hands-on guide to building web applications using React and Redux.",
    "totalCopies": 3,
    "availableCopies": 3,
    "createdAt": new Date(),
    "updatedAt": new Date()
  },
  {
    "isbn": "9780135957059",
    "title": "The Pragmatic Programmer",
    "author": "David Thomas, Andrew Hunt",
    "publisher": "Addison-Wesley Professional",
    "publishedYear": 2019,
    "description": "Your journey to mastery in software development.",
    "totalCopies": 4,
    "availableCopies": 4,
    "createdAt": new Date(),
    "updatedAt": new Date()
  }
])
