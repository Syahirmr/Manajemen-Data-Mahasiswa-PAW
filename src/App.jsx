import { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  initDB,
  tambahMahasiswaDB,
  ambilSemuaMahasiswaDB,
  hapusMahasiswaDB,
  updateMahasiswaDB,
} from "./db";
import Papa from "papaparse";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { motion, AnimatePresence } from "framer-motion";

/**
 * App.jsx (Disempurnakan)
 * - Tema neon cyberpunk dark mode (blue-purple) dengan efek glow halus.
 * - Kontras teks ditingkatkan untuk keterbacaan.
 * - Animasi Framer Motion ditambah pada elemen.
 * - Responsif dan aksesibilitas diperbaiki.
 */

export default function App() {
  const [mahasiswa, setMahasiswa] = useState([]);
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const itemsPerPage = 5;

  // Detect screen size
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load dark mode preference
  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "true") setDarkMode(true);
  }, []);

  // Persist dark mode
  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // Fetch data from IndexedDB
  useEffect(() => {
    const fetchData = async () => {
      await initDB();
      const data = await ambilSemuaMahasiswaDB();
      setMahasiswa(Array.isArray(data) ? [...data] : []);
    };
    fetchData();
  }, []);

  const tambahMahasiswa = async (e) => {
    e.preventDefault();
    if (!nama.trim() || !nim.trim() || !jurusan.trim()) {
      toast.error("❌ Lengkapi semua field!");
      document
        .querySelectorAll("input")
        .forEach((input) => input.classList.add("border-red-500"));
      setTimeout(
        () =>
          document
            .querySelectorAll("input")
            .forEach((input) => input.classList.remove("border-red-500")),
        2000
      );
      return;
    }

    const nimSudahAda = mahasiswa.some(
      (m) => m.nim === nim.trim() && m.id !== editId
    );
    if (nimSudahAda) return toast.error("⚠️ NIM sudah terdaftar!");

    if (editId) {
      const payload = {
        id: editId,
        nama: nama.trim(),
        nim: nim.trim(),
        jurusan: jurusan.trim(),
      };
      await updateMahasiswaDB(editId, payload);
      setMahasiswa((prev) => prev.map((m) => (m.id === editId ? payload : m)));
      setEditId(null);
      toast.success("✅ Data berhasil diperbarui!");
    } else {
      const dataBaru = {
        id: Date.now().toString(),
        nama: nama.trim(),
        nim: nim.trim(),
        jurusan: jurusan.trim(),
      };
      await tambahMahasiswaDB(dataBaru);
      setMahasiswa((prev) => [...prev, dataBaru]);
      toast.success("🎉 Data berhasil ditambahkan!");
    }

    setNama("");
    setNim("");
    setJurusan("");
    setCurrentPage(Math.ceil((mahasiswa.length + 1) / itemsPerPage));
  };

  const hapusMahasiswa = async (id) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    await hapusMahasiswaDB(id);
    setMahasiswa((prev) => prev.filter((m) => m.id !== id));
    toast.success("🗑️ Data berhasil dihapus!");
  };

  const mulaiEdit = (m) => {
    setNama(m.nama);
    setNim(m.nim);
    setJurusan(m.jurusan);
    setEditId(m.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasilFilter = mahasiswa.filter(
    (m) =>
      m.nama.toLowerCase().includes(search.toLowerCase()) ||
      m.jurusan.toLowerCase().includes(search.toLowerCase()) ||
      m.nim.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(hasilFilter.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = hasilFilter.slice(startIndex, startIndex + itemsPerPage);

  const exportCSV = () => {
    if (mahasiswa.length === 0)
      return toast.error("⚠️ Tidak ada data untuk diekspor!");
    const csv = Papa.unparse(mahasiswa);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data_mahasiswa.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("📦 Data berhasil diekspor ke CSV!");
  };

  const exportPDF = () => {
    if (mahasiswa.length === 0)
      return toast.error("⚠️ Tidak ada data untuk diekspor!");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFontSize(14);
    doc.text("Data Mahasiswa", 40, 40);
    doc.autoTable({
      startY: 60,
      head: [["Nama", "NIM", "Jurusan"]],
      body: mahasiswa.map((m) => [m.nama, m.nim, m.jurusan]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [30, 41, 255] },
    });
    doc.save("data-mahasiswa.pdf");
    toast.success("📄 Data berhasil diekspor ke PDF!");
  };

  const neonCard = darkMode
    ? "bg-gradient-to-br from-[#151026]/80 via-[#1b1636]/60 to-[#0b0820]/70 border border-[#6b21a8]/40 shadow-[0_6px_30px_#6b21a8]/20"
    : "bg-white shadow-md";

  const neonBtn =
    "transition transform hover:-translate-y-1 hover:scale-105 active:translate-y-0.5 shadow-[0_0_12px_rgba(99,102,241,0.12)]";

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 transition-all duration-700 ${
        darkMode
          ? "bg-gradient-to-br from-[#0b1020] via-[#1b0938] to-[#06040b] text-gray-100"
          : "bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-gray-900"
      }`}
    >
      <Toaster position="top-right" reverseOrder={false} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className={`w-full max-w-4xl rounded-2xl p-8 ${
          darkMode ? "backdrop-blur-md" : ""
        }`}
        style={{
          boxShadow: darkMode
            ? "0 8px 40px rgba(107,33,168,0.12), inset 0 1px 0 rgba(255,255,255,0.02)"
            : "0 10px 40px rgba(2,6,23,0.08)",
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className={`text-3xl font-extrabold tracking-tight ${
                darkMode
                  ? "text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-400 to-pink-500 drop-shadow-[0_0_15px_rgba(168,85,247,0.35)]"
                  : "text-white/95 drop-shadow-md"
              }`}
            >
              🎓 Manajemen Data Mahasiswa
            </motion.h1>
            <p
              className={`mt-1 text-sm ${
                darkMode ? "text-[#d6cfff]/80" : "text-white/80"
              }`}
            >
              CRUD, IndexedDB, export CSV & PDF, responsive + neon UI
            </p>
          </div>

          <motion.button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark mode"
            whileHover={{
              scale: 1.1,
              boxShadow: "0 0 15px rgba(124,58,237,0.2)",
            }}
            className={`p-3 rounded-full ${
              darkMode
                ? "bg-gradient-to-br from-purple-600 to-blue-500"
                : "bg-white/90"
            } ${neonBtn}`}
          >
            {darkMode ? "🌞" : "🌙"}
          </motion.button>
        </div>

        {/* Form */}
        <form
          onSubmit={tambahMahasiswa}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
        >
          <motion.input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama"
            aria-label="Masukkan nama"
            className={`rounded-xl p-3 outline-none transition placeholder-opacity-70 ${
              darkMode
                ? "bg-[#0f0b1a] border border-[#5b21b6] text-white placeholder-[#bfb7ff] focus:ring-2 focus:ring-[#7c3aed]/60"
                : "bg-white border border-gray-200 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-300"
            }`}
            style={{
              boxShadow: darkMode
                ? "0 4px 20px rgba(124,58,237,0.09)"
                : "0 4px 20px rgba(99,102,241,0.08)",
            }}
          />
          <motion.input
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            placeholder="NIM"
            aria-label="Masukkan NIM"
            className={`rounded-xl p-3 outline-none transition placeholder-opacity-70 ${
              darkMode
                ? "bg-[#0f0b1a] border border-[#5b21b6] text-white placeholder-[#bfb7ff] focus:ring-2 focus:ring-[#7c3aed]/60"
                : "bg-white border border-gray-200 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-300"
            }`}
            style={{
              boxShadow: darkMode
                ? "0 4px 20px rgba(124,58,237,0.09)"
                : "0 4px 20px rgba(99,102,241,0.08)",
            }}
          />
          <motion.input
            value={jurusan}
            onChange={(e) => setJurusan(e.target.value)}
            placeholder="Jurusan"
            aria-label="Masukkan jurusan"
            className={`rounded-xl p-3 outline-none transition placeholder-opacity-70 ${
              darkMode
                ? "bg-[#0f0b1a] border border-[#5b21b6] text-white placeholder-[#bfb7ff] focus:ring-2 focus:ring-[#7c3aed]/60"
                : "bg-white border border-gray-200 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-300"
            }`}
            style={{
              boxShadow: darkMode
                ? "0 4px 20px rgba(124,58,237,0.09)"
                : "0 4px 20px rgba(99,102,241,0.08)",
            }}
          />
          <motion.button
            type="submit"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 0 15px rgba(124,58,237,0.18)",
            }}
            className={`md:col-span-3 py-3 rounded-xl text-white font-medium ${
              editId
                ? "bg-yellow-500 hover:bg-yellow-600"
                : "bg-gradient-to-r from-blue-500 to-purple-600"
            } ${neonBtn}`}
          >
            {editId ? "Simpan Perubahan" : "Tambah Mahasiswa"}
          </motion.button>
        </form>

        {/* Search + Actions */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <motion.input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="🔍 Cari nama, NIM, atau jurusan..."
            aria-label="Cari data"
            className={`w-full md:w-2/3 rounded-xl p-3 outline-none transition placeholder-opacity-70 ${
              darkMode
                ? "bg-[#0f0b1a] border border-[#50308d] text-white placeholder-[#cdbaff] focus:ring-2 focus:ring-[#7c3aed]/60"
                : "bg-white border border-gray-200 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-300"
            }`}
            style={{
              boxShadow: darkMode
                ? "0 4px 20px rgba(124,58,237,0.09)"
                : "0 4px 20px rgba(99,102,241,0.08)",
            }}
          />
          <div className="flex gap-2">
            <motion.button
              onClick={exportCSV}
              whileHover={{ scale: 1.1, boxShadow: "0 0 15px rgba(16,185,129,0.2)" }}
              className={`px-4 py-2 rounded-lg text-sm text-white ${neonBtn}`}
              style={{ background: "linear-gradient(90deg,#10b981,#059669)" }}
            >
              📦 Export CSV
            </motion.button>
            <motion.button
              onClick={exportPDF}
              whileHover={{ scale: 1.1, boxShadow: "0 0 15px rgba(239,68,68,0.2)" }}
              className={`px-4 py-2 rounded-lg text-sm text-white ${neonBtn}`}
              style={{ background: "linear-gradient(90deg,#ef4444,#dc2626)" }}
            >
              📄 Export PDF
            </motion.button>
          </div>
        </div>

        {/* Data Container */}
        <div
          className={`rounded-xl p-4 transition ${
            darkMode
              ? "bg-[#0b0b14] border border-[#3b0764]"
              : "bg-white/90 border border-gray-100"
          }`}
          style={{
            boxShadow: darkMode
              ? "inset 0 2px 20px rgba(124,58,237,0.04)"
              : undefined,
          }}
        >
        <AnimatePresence mode="wait">
          {currentData.length === 0 ? (
            <motion.p
              key="nodata"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`text-center ${
                darkMode ? "text-[#d6cfff]" : "text-gray-600"
              }`}
            >
              {mahasiswa.length === 0 ? "Belum ada data." : "Data tidak ditemukan."}
            </motion.p>
          ) : isMobile ? (
            // ✅ MOBILE VIEW
            <motion.div
              key="cards"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-3"
            >
              {currentData.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className={`${neonCard} border p-4 rounded-xl`}
                  style={{
                    borderColor: darkMode ? "rgba(139,92,246,0.35)" : undefined,
                  }}
                  whileHover={{
                    translateY: -6,
                    boxShadow: darkMode
                      ? "0 10px 40px rgba(108,81,255,0.14)"
                      : "0 10px 30px rgba(0,0,0,0.08)",
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-lg">{m.nama}</p>
                      <p className="text-sm opacity-80">NIM: {m.nim}</p>
                      <p className="text-sm opacity-80">Jurusan: {m.jurusan}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <motion.button
                        onClick={() => mulaiEdit(m)}
                        whileHover={{
                          scale: 1.1,
                          boxShadow: "0 0 10px rgba(234,179,8,0.3)",
                        }}
                        aria-label="Edit data mahasiswa"
                        className={`px-4 py-2 rounded-md bg-yellow-400 text-white text-sm hover:brightness-110 transition ${neonBtn}`}
                      >
                        Edit
                      </motion.button>
                      <motion.button
                        onClick={() => hapusMahasiswa(m.id)}
                        whileHover={{
                          scale: 1.1,
                          boxShadow: "0 0 10px rgba(239,68,68,0.3)",
                        }}
                        aria-label="Hapus data mahasiswa"
                        className={`px-4 py-2 rounded-md bg-red-500 text-white text-sm hover:brightness-110 transition ${neonBtn}`}
                      >
                        Hapus
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* ✅ Pagination untuk Mobile View */}
              <div className="flex justify-center items-center gap-3 mt-4">
                <motion.button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 10px rgba(124,58,237,0.1)",
                  }}
                  className="px-3 py-1 rounded-md bg-gray-200 text-sm disabled:opacity-50"
                >
                  ⬅ Prev
                </motion.button>
                <span className="text-sm font-medium">{`Halaman ${currentPage} / ${totalPages}`}</span>
                <motion.button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 10px rgba(124,58,237,0.1)",
                  }}
                  className="px-3 py-1 rounded-md bg-gray-200 text-sm disabled:opacity-50"
                >
                  Next ➡
                </motion.button>
              </div>
            </motion.div>
          ) : (
            // ✅ DESKTOP TABLE VIEW
            <motion.div
              key="table"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <table className="w-full text-left mb-4">
                <thead>
                  <tr
                    className={`${
                      darkMode ? "text-[#d6cfff]" : "text-gray-700"
                    }`}
                  >
                    <th className="p-2">Nama</th>
                    <th className="p-2">NIM</th>
                    <th className="p-2">Jurusan</th>
                    <th className="p-2 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {currentData.map((m) => (
                    <motion.tr
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22 }}
                      whileHover={{
                        background: darkMode
                          ? "rgba(124,58,237,0.04)"
                          : "rgba(99,102,241,0.03)",
                      }}
                      className="border-b"
                    >
                      <td className="p-2">{m.nama}</td>
                      <td className="p-2">{m.nim}</td>
                      <td className="p-2">{m.jurusan}</td>
                      <td className="p-2 text-center space-x-2">
                        <motion.button
                          onClick={() => mulaiEdit(m)}
                          whileHover={{ scale: 1.1 }}
                          aria-label="Edit data mahasiswa"
                          className="px-3 py-1 rounded-md bg-yellow-400 text-white text-sm hover:brightness-110 transition"
                        >
                          Edit
                        </motion.button>
                        <motion.button
                          onClick={() => hapusMahasiswa(m.id)}
                          whileHover={{ scale: 1.1 }}
                          aria-label="Hapus data mahasiswa"
                          className="px-3 py-1 rounded-md bg-red-500 text-white text-sm hover:brightness-110 transition"
                        >
                          Hapus
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Desktop */}
              <div className="flex justify-center items-center gap-3 mt-4">
                <motion.button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 10px rgba(124,58,237,0.1)",
                  }}
                  className="px-3 py-1 rounded-md bg-gray-200 text-sm disabled:opacity-50"
                >
                  ⬅ Prev
                </motion.button>
                <span className="text-sm font-medium">{`Halaman ${currentPage} / ${totalPages}`}</span>
                <motion.button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 10px rgba(124,58,237,0.1)",
                  }}
                  className="px-3 py-1 rounded-md bg-gray-200 text-sm disabled:opacity-50"
                >
                  Next ➡
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
