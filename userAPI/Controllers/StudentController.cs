
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using userAPI.Data;
using userAPI.Models;

namespace userAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StudentController : ControllerBase
    {
        private readonly AppDbContext _context;

        public StudentController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/student
        [HttpGet]
        public async Task<IActionResult> GetStudents()
        {
            var students = await _context.Students.ToListAsync();
            return Ok(students);
        }

        // POST: api/student
        [HttpPost]
        public async Task<IActionResult> AddStudent(Student student)
        {
            _context.Students.Add(student);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Student Added Successfully",
                data = student
            });
        }

        // PUT: api/student/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateStudent(int id, Student student)
        {
            var existingStudent = await _context.Students.FindAsync(id);

            if (existingStudent == null)
            {
                return NotFound("Student not found");
            }

            existingStudent.Name = student.Name;
            existingStudent.Email = student.Email;
            existingStudent.Course = student.Course;
            existingStudent.Age = student.Age;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Student Updated Successfully",
                data = existingStudent
            });
        }

        // DELETE: api/student/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteStudent(int id)
        {
            var student = await _context.Students.FindAsync(id);

            if (student == null)
            {
                return NotFound("Student not found");
            }

            _context.Students.Remove(student);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Student Deleted Successfully"
            });
        }
    }
}
