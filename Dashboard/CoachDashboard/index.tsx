import { useEffect, useState } from "react";

export default function CoachDashboard() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState({});
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [exercises, setExercises] = useState([]);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [newExerciseReps, setNewExerciseReps] = useState(10);
  const [selectedExercises, setSelectedExercises] = useState<any>({});
  const [showStudentModal, setShowStudentModal] = useState(false);

  const [newStudent, setNewStudent] = useState({
    name: "",
    program: "",
    password: "",
  });

  useEffect(() => {
    fetch("http://localhost:5000/attendance")
        .then((res) => res.json())
        .then((data) => {
            console.log("Attendance:", data);
            setAttendance(data);
        });

    fetch("http://localhost:5000/students")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setStudents(data);
      });

    fetch("http://localhost:5000/exercises")
    .then((res) => res.json())
    .then((data) => {
        console.log("Exercises:", data);
        setExercises(data);
    });  
  }, []);

  const saveAttendance = async (studentId: number) => {
    await fetch("http://localhost:5000/attendance", {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify({
        student_id: studentId,
        attendance_date: new Date().toISOString().split("T")[0],
        status: attendanceStatus[studentId]
            ? "Present"
            : "Absent",
        }),
    });

    alert("Attendance saved!");
    };

    const addExercise = async () => {
        await fetch("http://localhost:5000/exercises", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({
            exercise_name: newExerciseName,
            sets: 3,
            reps: newExerciseReps,
            exercise_date: new Date().toISOString().split("T")[0],
            created_by: 1,
            }),
        });

        const res = await fetch("http://localhost:5000/exercises");
        const data = await res.json();

        setExercises(data);
        setNewExerciseName("");
        setNewExerciseReps(10);

        alert("Exercise added!");
        };

    const addStudent = async () => {
        try {
            const res = await fetch("http://localhost:5000/students", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: newStudent.name,
                program: newStudent.program,
                password: newStudent.password,
            }),
            });

            if (!res.ok) {
            throw new Error("Failed to add student");
            }

            // Refresh students
            const studentsRes = await fetch("http://localhost:5000/students");
            const studentsData = await studentsRes.json();
            setStudents(studentsData);

            // Clear form
            setNewStudent({
            name: "",
            program: "",
            password: "",
            });

            setShowStudentModal(false);

            alert("Student added successfully!");
        } catch (err) {
            console.error(err);
            alert("Error adding student");
        }
        };    

    return (
    <div className="p-6 text-white">
        <h1 className="text-3xl font-bold mb-6">Coach Dashboard</h1>

        <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Students</h2>

        <button
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-white"
            onClick={() => setShowStudentModal(true)}
        >
            + Add Student
        </button>
        </div>

        <table className="w-full border border-gray-600">
        <thead>
            <tr className="bg-gray-800">
            <th className="border border-gray-600 p-2 text-white">ID</th>
            <th className="border border-gray-600 p-2 text-white">Name</th>
            <th className="border border-gray-600 p-2 text-white">Program</th>
            <th className="border border-gray-600 p-2 text-white">
            Present Today
            </th>
            <th className="border border-gray-600 p-2 text-white">
            Action
            </th>
            <th className="border border-gray-600 p-2">
            Assign Exercise
            </th>
            </tr>
        </thead>

        <tbody>
            {students.map((student: any) => (
            <tr key={student.id} className="bg-gray-900">
                <td className="border border-gray-600 p-2 text-white">
                {student.id}
                </td>
                <td className="border border-gray-600 p-2 text-white">
                {student.name}
                </td>
                <td className="border border-gray-600 p-2 text-white">
                {student.program}
                </td>
                <td className="border border-gray-600 p-2 text-center">
                <input
                    type="checkbox"
                    onChange={(e) =>
                    setAttendanceStatus({
                        ...attendanceStatus,
                        [student.id]: e.target.checked,
                    })
                    }
                />
                </td>
                <td>
                <button
                    className="bg-blue-500 px-3 py-1 rounded"
                    onClick={() => saveAttendance(student.id)}
                    >
                    Save
                    </button>
                </td>
                <td className="border border-gray-600 p-2 text-center">
                <button
                    className="bg-purple-600 px-3 py-1 rounded"
                    onClick={() => {
                    setSelectedStudent(student);
                    setShowExerciseModal(true);
                    }}
                >
                    Assign
                </button>
                </td>
            </tr>
            ))}
        </tbody>
        </table>
        {showExerciseModal && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center">
            <div className="bg-gray-800 p-6 rounded-lg w-[600px] max-h-[80vh] overflow-y-auto">

            <h2 className="text-2xl font-bold mb-4">
                Assign Exercises - {selectedStudent?.name}
            </h2>
            <div className="space-y-4 mb-6">
            {exercises.map((exercise: any) => (
                <div
                key={exercise.id}
                className="flex items-center justify-between bg-gray-700 p-3 rounded"
                >
                <div>
                    <p className="font-semibold">{exercise.exercise_name}</p>
                    <p className="text-sm text-gray-300">
                    Default: {exercise.sets} sets × {exercise.reps} reps
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <input
                    type="checkbox"
                    className="w-5 h-5"
                    />

                    <input
                    type="number"
                    placeholder="Reps"
                    defaultValue={exercise.reps}
                    className="w-20 p-2 rounded bg-gray-900 border border-gray-600"
                    />
                </div>
                </div>
            ))}
            </div>

            <hr className="my-6 border-gray-600" />

            <h3 className="text-xl font-semibold mb-3">
            Add New Exercise
            </h3>

            <div className="flex gap-3 mb-6">
            <input
                type="text"
                placeholder="Exercise Name"
                value={newExerciseName}
                onChange={(e) => setNewExerciseName(e.target.value)}
                className="flex-1 p-2 rounded bg-gray-900 border border-gray-600 text-white"
            />

            <input
                type="number"
                placeholder="Reps"
                value={newExerciseReps}
                onChange={(e) => setNewExerciseReps(Number(e.target.value))}
                className="w-24 p-2 rounded bg-gray-900 border border-gray-600 text-white"
            />

            <button
                onClick={addExercise}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
            >
                Add
            </button>
            </div>

            <button
                className="bg-red-600 px-4 py-2 rounded"
                onClick={() => setShowExerciseModal(false)}
            >
                Close
            </button>

            </div>
        </div>
        )}

        {showStudentModal && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center">
            <div className="bg-gray-800 p-6 rounded-lg w-[450px]">

            <h2 className="text-2xl font-bold mb-4">
                Add Student
            </h2>

            <input
                type="text"
                placeholder="Student Name"
                value={newStudent.name}
                onChange={(e) =>
                setNewStudent({
                    ...newStudent,
                    name: e.target.value,
                })
                }
                className="w-full mb-3 p-2 rounded bg-gray-900 border border-gray-600 text-white"
            />

            <input
                type="text"
                placeholder="Program"
                value={newStudent.program}
                onChange={(e) =>
                setNewStudent({
                    ...newStudent,
                    program: e.target.value,
                })
                }
                className="w-full mb-3 p-2 rounded bg-gray-900 border border-gray-600 text-white"
            />

            <input
                type="password"
                placeholder="Password"
                value={newStudent.password}
                onChange={(e) =>
                setNewStudent({
                    ...newStudent,
                    password: e.target.value,
                })
                }
                className="w-full mb-4 p-2 rounded bg-gray-900 border border-gray-600 text-white"
            />

            <div className="flex justify-end gap-3">
                <button
                onClick={() => setShowStudentModal(false)}
                className="bg-red-600 px-4 py-2 rounded"
                >
                Cancel
                </button>

                <button
                onClick={addStudent}
                className="bg-green-600 px-4 py-2 rounded"
                >
                Add Student
                </button>
            </div>

            </div>
        </div>
        )}
    </div>
    );
}