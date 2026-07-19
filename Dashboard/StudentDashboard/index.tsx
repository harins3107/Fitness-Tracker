import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";  

export default function StudentDashboard() {
  const [assignedExercises, setAssignedExercises] = useState([]);
  const [student, setStudent] = useState<any>(null);
  const [attendance, setAttendance] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]); 

  useEffect(() => {
    fetch("http://localhost:5000/student/1")
        .then((res) => res.json())
        .then((data) => {
            console.log("Student:", data);
            setStudent(data);
        });

    fetch("http://localhost:5000/attendance/1")
        .then((res) => res.json())
        .then((data) => {
            console.log("Attendance:", data);
            setAttendance(data);
        });    

    fetch("http://localhost:5000/weekly-progress/1")
        .then((res) => res.json())
        .then((data) => {
            setWeeklyData(data);
        });    

    fetch("http://localhost:5000/assigned-exercises/1")
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setAssignedExercises(data);
      });
  }, []);

    const totalDays = attendance.length;

    const presentDays = attendance.filter(
    (record: any) => record.status === "Present"
    ).length;

    const attendancePercentage =
    totalDays > 0
        ? Math.round((presentDays / totalDays) * 100)
        : 0;

    const completedExercises = assignedExercises.filter(
    (exercise: any) => exercise.completed
    ).length;

    const remainingExercises =
    assignedExercises.length - completedExercises;

    const progress =
    assignedExercises.length > 0
        ? Math.round(
            (completedExercises / assignedExercises.length) * 100
        )
        : 0;    

    const chartData = [
    {
        name: "Completed",
        value: completedExercises,
    },
    {
        name: "Remaining",
        value: remainingExercises,
    },
    ];

    const COLORS = ["#22c55e", "#06b6d4"];    

    const markComplete = async (exerciseId: number) => {
    await fetch(`http://localhost:5000/complete-exercise/${exerciseId}`, {
        method: "PUT",
    });

    // Reload exercises
    const res = await fetch("http://localhost:5000/assigned-exercises/1");
    const data = await res.json();
    setAssignedExercises(data);
    };   

  return (
    <div className="min-h-screen bg-[#071A2E] text-white p-8">

      <h1 className="text-4xl font-bold">
      Welcome, {student?.name || "Student"} 👋
      </h1>

      <p className="text-gray-400 mt-2">
        Here's your fitness progress.
      </p>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mt-10">

        <div className="bg-[#0F2744] rounded-xl p-6">
        <h3 className="text-gray-400">Attendance</h3>

        <p className="text-4xl font-bold text-cyan-400 mt-2">
            {attendancePercentage}%
        </p>

        <p className="text-gray-400 mt-2">
            {presentDays} / {totalDays} Days Present
        </p>
        </div>

        <div className="bg-[#0F2744] rounded-xl p-6">
        <h3 className="text-gray-400">Exercises</h3>
        <p className="text-4xl font-bold text-green-400 mt-2">
            {assignedExercises.length}
        </p>
        <p className="text-gray-400 mt-2">
            Assigned Today
        </p>
        </div>

        <div className="bg-[#0F2744] rounded-xl p-6">
          <h3 className="text-gray-400">Program</h3>
          <p className="text-2xl font-bold text-teal-400 mt-2">
            {student?.program || "Loading..."}
          </p>
        </div>

      </div>

    <div className="mt-8 bg-[#0F2744] rounded-xl p-6">
    <h2 className="text-2xl font-bold mb-4">
        Workout Progress
    </h2>

    <div className="w-full bg-gray-700 rounded-full h-6">
        <div
        className="bg-cyan-400 h-6 rounded-full"
        style={{ width: `${progress}%` }}
        ></div>
    </div>

    <p className="mt-4 text-lg">
        {progress}% Completed
    </p>

    <p className="text-gray-400">
        {completedExercises} Completed • {remainingExercises} Remaining
    </p>
    </div>

    <div className="mt-8 bg-[#0F2744] rounded-xl p-6">
    <h2 className="text-2xl font-bold mb-6">
        Weekly Workout Progress
    </h2>

    <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
        <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />

            <Bar
            dataKey="completed"
            fill="#14b8a6"
            radius={[8, 8, 0, 0]}
            />
        </BarChart>
        </ResponsiveContainer>
    </div>
    </div>

      {/* Today's Workout */}
      <div className="mt-10 bg-slate-800 rounded-xl p-6">

        <h2 className="text-2xl font-bold mb-6">
          Today's Workout
        </h2>

        <table className="w-full">

          <thead>
            <tr className="text-left border-b border-gray-600">
              <th className="p-3">Exercise</th>
              <th className="p-3">Sets</th>
              <th className="p-3">Reps</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>

          <tbody>

            {assignedExercises.map((exercise: any) => (
              <tr
                key={exercise.id}
                className="border-b border-gray-700"
              >
                <td className="p-3">
                  {exercise.exercise_name}
                </td>

                <td className="p-3">
                  {exercise.sets}
                </td>

                <td className="p-3">
                  {exercise.reps}
                </td>

                <td className="p-3">
                  {exercise.completed ? (
                    <button
                        disabled
                        className="bg-green-700 px-4 py-2 rounded cursor-not-allowed"
                    >
                        ✅ Completed
                    </button>
                    ) : (
                    <button
                        onClick={() => markComplete(exercise.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded"
                    >
                        Mark Complete
                    </button>
                    )}
                </td>
              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}