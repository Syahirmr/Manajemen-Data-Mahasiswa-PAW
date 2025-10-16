export default function StudentTable({ students, onDelete }) {
  if (students.length === 0) {
    return <p className="text-gray-500">Belum ada data mahasiswa.</p>;
  }

  return (
    <div className="overflow-x-auto w-full max-w-3xl">
      <table className="w-full border-collapse bg-white shadow-lg rounded-2xl overflow-hidden">
        <thead className="bg-blue-600 text-white">
          <tr>
            <th className="py-2 px-4">No</th>
            <th className="py-2 px-4">Nama</th>
            <th className="py-2 px-4">NIM</th>
            <th className="py-2 px-4">Jurusan</th>
            <th className="py-2 px-4">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => (
            <tr key={index} className="border-t text-center">
              <td className="py-2 px-4">{index + 1}</td>
              <td className="py-2 px-4">{student.name}</td>
              <td className="py-2 px-4">{student.nim}</td>
              <td className="py-2 px-4">{student.major}</td>
              <td className="py-2 px-4">
                <button
                  onClick={() => onDelete(index)}
                  className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600"
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
