
import { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {

    const API_URL =  "http://localhost:5059/api/student";

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [course, setCourse] = useState("");
    const [age, setAge] = useState("");

    const [editId, setEditId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const formRef = useRef(null);

    // GET: Load students from SQL Server
    const loadStudents = async () => {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const data = await response.json();

        setStudents(data);
        setError("");

        return data;
    };

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                await loadStudents();
            } catch (error) {
                console.error(error);
                setError("Unable to load students. Please check the backend.");
            } finally {
                setLoading(false);
            }
        };

        fetchStudents();
    }, []);

    // Dashboard calculations
    const totalStudents = students.length;

    const totalCourses = new Set(
        students.map(student => student.course.trim().toLowerCase())
    ).size;

    const averageAge = totalStudents > 0
        ? (
            students.reduce(
                (total, student) => total + Number(student.age), 0
            ) / totalStudents
        ).toFixed(1)
        : "0";

    // POST and PUT: Add or update student
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !email.trim() || !course.trim() || !age) {
            alert("Please fill all fields");
            return;
        }

        const duplicateEmail = students.some(student =>
            student.email.toLowerCase() === email.trim().toLowerCase() &&
            student.id !== editId
        );

        if (duplicateEmail) {
            alert("Email address already exists!");
            return;
        }

        const studentData = {
            name: name.trim(),
            email: email.trim(),
            course: course.trim(),
            age: Number(age)
        };

        try {
            setSubmitting(true);

            let response;

            if (editId !== null) {

                // PUT: Update existing student
                response = await fetch(`${API_URL}/${editId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(studentData)
                });

                if (!response.ok) {
                    throw new Error("Failed to update student");
                }

                await loadStudents();

                alert("Student Updated Successfully!");

                setEditId(null);

            } else {

                // POST: Add new student
                response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(studentData)
                });

                if (!response.ok) {
                    throw new Error("Failed to add student");
                }

                await loadStudents();

                alert("Student Added Successfully!");
            }

            clearForm();

        } catch (error) {
            console.error("Error saving student:", error);

            alert(
                editId !== null
                    ? "Unable to update student. Please check the backend."
                    : "Unable to add student. Please check the backend."
            );

        } finally {
            setSubmitting(false);
        }
    };

    // Clear form
    const clearForm = () => {
        setEditId(null);
        setName("");
        setEmail("");
        setCourse("");
        setAge("");
    };

    // Load selected student into form
    const handleEdit = (student) => {
        setEditId(student.id);
        setName(student.name);
        setEmail(student.email);
        setCourse(student.course);
        setAge(String(student.age));

        formRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    // DELETE: Remove student from SQL Server
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Failed to delete student");
            }

            await loadStudents();

            if (editId === id) {
                clearForm();
            }

            alert("Student Deleted Successfully!");

        } catch (error) {
            console.error("Error deleting student:", error);
            alert("Unable to delete student. Please check the backend.");
        }
    };

    // Search students
    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.course.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleClearSearch = () => {
        setSearchTerm("");
    };

    return (
        <div className="app">

            <header className="header">
                <h1>Student Management System</h1>
                <p>Manage your students in one place</p>
            </header>

            <main className="container">

                {/* Dashboard */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <h3>Total Students</h3>
                        <p>{totalStudents}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Courses</h3>
                        <p>{totalCourses}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Average Age</h3>
                        <p>{averageAge}</p>
                    </div>

                </section>

                {/* Add and Edit Form */}
                <section className="form-section" ref={formRef}>

                    <h2>
                        {editId !== null
                            ? "Edit Student Details"
                            : "Add New Student"}
                    </h2>

                    <form onSubmit={handleSubmit}>

                        <input
                            type="text"
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />

                        <input
                            type="text"
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <input
                            type="number"
                            placeholder="Age"
                            value={age}
                            onChange={e => setAge(e.target.value)}
                            required
                            min="1"
                        />

                        <button type="submit" disabled={submitting}>
                            {submitting
                                ? "Saving..."
                                : editId !== null
                                    ? "Update Student"
                                    : "Add Student"}
                        </button>

                        {editId !== null && (
                            <button
                                type="button"
                                className="delete-btn"
                                onClick={clearForm}
                            >
                                Cancel
                            </button>
                        )}

                    </form>
                </section>

                {/* Student List */}
                <section className="table-section">

                    <div className="table-heading">
                        <h2>Student List</h2>

                        <p className="student-count">
                            Showing {filteredStudents.length} of {totalStudents} students
                        </p>
                    </div>

                    {/* Search */}
                    <div className="search-container">

                        <input
                            type="text"
                            placeholder="Search by name, email or course..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />

                        {searchTerm.trim() !== "" && (
                            <button
                                type="button"
                                className="clear-search-btn"
                                onClick={handleClearSearch}
                            >
                                Clear Search
                            </button>
                        )}

                    </div>

                    {/* Table */}
                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Course</th>
                                <th>Age</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="6" className="empty-message">
                                        Loading students...
                                    </td>
                                </tr>

                            ) : error ? (

                                <tr>
                                    <td colSpan="6" className="empty-message">
                                        {error}
                                    </td>
                                </tr>

                            ) : filteredStudents.length > 0 ? (

                                filteredStudents.map(student => (

                                    <tr key={student.id}>

                                        <td>{student.id}</td>
                                        <td>{student.name}</td>
                                        <td>{student.email}</td>
                                        <td>{student.course}</td>
                                        <td>{student.age}</td>

                                        <td>
                                            <button
                                                type="button"
                                                className="edit-btn"
                                                onClick={() => handleEdit(student)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-btn"
                                                onClick={() => handleDelete(student.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="6" className="empty-message">
                                        {students.length === 0
                                            ? "No students available. Add your first student to get started!"
                                            : "No students found. Try another search."
                                        }
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </section>

            </main>

            {/* Footer */}
            <footer className="footer">
                <h3>Student Management System</h3>
                <p>Making student management simple and efficient.</p>

                <p className="copyright">
                    © {new Date().getFullYear()} Student Management System. All rights reserved.
                </p>
            </footer>

        </div>
    );
}

export default App;
