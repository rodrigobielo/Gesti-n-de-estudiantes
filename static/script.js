class StudentManager {
    constructor() {
        this.baseUrl = '';
        this.currentStudentId = null;
        this.init();
    }

    init() {
        this.loadStudents();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('student-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.cancelEdit();
        });
    }

    async loadStudents() {
        try {
            const response = await fetch('/students');
            const students = await response.json();
            this.renderStudents(students);
        } catch (error) {
            console.error('Error loading students:', error);
        }
    }

    renderStudents(students) {
        const container = document.getElementById('students-list');
        
        if (students.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 40px;">No hay estudiantes registrados</p>';
            return;
        }

        container.innerHTML = students.map(student => `
            <div class="student-card" data-id="${student.id}">
                <div class="student-info">
                    <h3>${this.escapeHtml(student.name)}</h3>
                    <p><strong>Email:</strong> ${this.escapeHtml(student.email)}</p>
                    <p><strong>Edad:</strong> ${student.age} años</p>
                    <p><strong>Grado:</strong> ${this.escapeHtml(student.grade)}</p>
                </div>
                <div class="student-actions">
                    <button class="btn-edit" onclick="studentManager.editStudent(${student.id})">
                        ✏️ Editar
                    </button>
                    <button class="btn-delete" onclick="studentManager.deleteStudent(${student.id})">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    async handleSubmit() {
        const studentData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            age: parseInt(document.getElementById('age').value),
            grade: document.getElementById('grade').value
        };

        try {
            if (this.currentStudentId) {
                await this.updateStudent(this.currentStudentId, studentData);
            } else {
                await this.createStudent(studentData);
            }
            this.resetForm();
            this.loadStudents();
        } catch (error) {
            console.error('Error saving student:', error);
            alert('Error al guardar el estudiante');
        }
    }

    async createStudent(studentData) {
        const response = await fetch('/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(studentData)
        });

        if (!response.ok) {
            throw new Error('Failed to create student');
        }
    }

    async updateStudent(id, studentData) {
        const response = await fetch(`/students/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(studentData)
        });

        if (!response.ok) {
            throw new Error('Failed to update student');
        }
    }

    async deleteStudent(id) {
        if (!confirm('¿Estás seguro de que quieres eliminar este estudiante?')) {
            return;
        }

        try {
            const response = await fetch(`/students/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.loadStudents();
            } else {
                throw new Error('Failed to delete student');
            }
        } catch (error) {
            console.error('Error deleting student:', error);
            alert('Error al eliminar el estudiante');
        }
    }

    async editStudent(id) {
        try {
            const response = await fetch(`/students/${id}`);
            const student = await response.json();

            document.getElementById('student-id').value = student.id;
            document.getElementById('name').value = student.name;
            document.getElementById('email').value = student.email;
            document.getElementById('age').value = student.age;
            document.getElementById('grade').value = student.grade;

            document.getElementById('form-title').textContent = 'Editar Estudiante';
            document.getElementById('submit-btn').textContent = 'Actualizar Estudiante';
            document.getElementById('cancel-btn').style.display = 'inline-block';

            this.currentStudentId = id;

            // Scroll to form
            document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            console.error('Error loading student for edit:', error);
        }
    }

    cancelEdit() {
        this.resetForm();
    }

    resetForm() {
        document.getElementById('student-form').reset();
        document.getElementById('student-id').value = '';
        document.getElementById('form-title').textContent = 'Agregar Estudiante';
        document.getElementById('submit-btn').textContent = 'Agregar Estudiante';
        document.getElementById('cancel-btn').style.display = 'none';
        this.currentStudentId = null;
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

// Inicializar la aplicación
const studentManager = new StudentManager();