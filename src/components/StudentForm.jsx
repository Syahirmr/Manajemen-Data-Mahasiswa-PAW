import { useState } from "react";

export default function StudentForm({ onAdd }) {
  const [form, setForm] = useState({ name: "", nim: "", major: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.nim || !form.major) return alert("Lengkapi semua data!");
    onAdd(form);
    setForm({ name: "", nim: "", major: "" });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md mb-6"
    >
      <h2 className="text-xl font-semibold mb-4 text-gray-700">Tambah Mahasiswa</h2>

      <input
        type="text"
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Nama Mahasiswa"
        className="border p-2 w-full mb-3 rounded-md"
      />

      <input
        type="text"
        name="nim"
        value={form.nim}
        onChange={handleChange}
        placeholder="NIM"
        className="border p-2 w-full mb-3 rounded-md"
      />

      <input
        type="text"
        name="major"
        value={form.major}
        onChange={handleChange}
        placeholder="Jurusan"
        className="border p-2 w-full mb-4 rounded-md"
      />

      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        Tambah
      </button>
    </form>
  );
}
