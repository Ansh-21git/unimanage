import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard, Users, BookOpen, FileText, Award, Calendar,
  Search, Plus, Edit2, Trash2, X, AlertCircle, GraduationCap
} from 'lucide-react';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  'https://cmzurzjalucztnjzjrdb.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtenVyemphbHVjenRuanpqcmRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1MDE1NTcsImV4cCI6MjA5MjA3NzU1N30.xurjhZrQs8n_SKw90pjHUKkYvj4Ce_daDnpKFEidm5U'
);

const globalStyles = `
  @keyframes blob {
    0% { transform: translate(0px, 0px) scale(1); }
    33% { transform: translate(30px, -50px) scale(1.1); }
    66% { transform: translate(-20px, 20px) scale(0.9); }
    100% { transform: translate(0px, 0px) scale(1); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateY(15px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }
  .animate-blob {
    animation: blob 7s infinite;
  }
  .animation-delay-2000 {
    animation-delay: 2s;
  }
  .animation-delay-4000 {
    animation-delay: 4s;
  }
  .animate-fade-in {
    animation: fadeIn 0.5s ease-out forwards;
  }
  .animate-slide-in {
    animation: slideIn 0.4s ease-out forwards;
  }
  .page-transition {
    animation: fadeIn 0.2s ease-out forwards;
  }
  .active-scale:active {
    transform: scale(0.95);
  }
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.4);
    border-radius: 10px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.6);
  }
`;

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  
  // Data State
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorToast, setErrorToast] = useState(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Forms State
  const [modalState, setModalState] = useState({ isOpen: false, type: '', mode: 'add', data: null });
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: '', id: null });
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchStudents();
    fetchCourses();
    fetchExams();
    fetchResults();
  }, []);

  const showError = (msg) => {
    setErrorToast(msg);
    setTimeout(() => setErrorToast(null), 3000);
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('students').select('*');
      if (error) throw error;
      if (data) setStudents(data);
    } catch (err) {
      showError('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('courses').select('*');
      if (error) throw error;
      if (data) setCourses(data);
    } catch (err) {
      showError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchExams = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('exams').select('*');
      if (error) throw error;
      if (data) setExams(data);
    } catch (err) {
      showError('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('results').select('*');
      if (error) throw error;
      if (data) setResults(data);
    } catch (err) {
      showError('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  // Navigation Tabs
  const tabs = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Students', icon: Users },
    { name: 'Courses', icon: BookOpen },
    { name: 'Exams', icon: FileText },
    { name: 'Results', icon: Award },
    { name: 'Timetable', icon: Calendar },
  ];

  // Helper Methods
  const openModal = (type, mode, data = null) => {
    setModalState({ isOpen: true, type, mode, data });
    setFormData(data || {});
  };

  const closeModal = () => {
    setModalState({ isOpen: false, type: '', mode: 'add', data: null });
    setFormData({});
  };

  const confirmDelete = (type, id) => {
    setDeleteConfirm({ isOpen: true, type, id });
  };

  const handleDelete = async () => {
    try {
      const { type, id } = deleteConfirm;
      const tableInfo = type === 'student' ? { name: 'students', pk: 'student_id' } :
                        type === 'course' ? { name: 'courses', pk: 'course_id' } :
                        type === 'exam' ? { name: 'exams', pk: 'exam_id' } :
                        { name: 'results', pk: 'result_id' };
                        
      const { error } = await supabase.from(tableInfo.name).delete().eq(tableInfo.pk, id);
      if (error) throw error;
      
      if (type === 'student') await fetchStudents();
      if (type === 'course') await fetchCourses();
      if (type === 'exam') await fetchExams();
      if (type === 'result') await fetchResults();
    } catch (err) {
      showError(`Failed to delete: ${err.message || ''}`);
    } finally {
      setDeleteConfirm({ isOpen: false, type: '', id: null });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const { type, mode, data: editData } = modalState;
    let submitData = {};
    let tableInfo = {};

    try {
      if (type === 'student') {
        tableInfo = { name: 'students', pk: 'student_id' };
        submitData = {
          student_id: mode === 'add' ? `S00${students.length + 1}` : editData.student_id,
          name: formData.name || '',
          email: formData.email || '',
          department: formData.department || '',
          semester: Number(formData.semester || 1),
          cgpa: Number(formData.cgpa || 0)
        };
      } else if (type === 'course') {
        tableInfo = { name: 'courses', pk: 'course_id' };
        submitData = {
          course_id: mode === 'add' ? `C00${courses.length + 1}` : editData.course_id,
          course_name: formData.course_name || '',
          course_code: formData.course_code || '',
          department: formData.department || '',
          credits: Number(formData.credits || 0),
          faculty: formData.faculty || ''
        };
      } else if (type === 'exam') {
        tableInfo = { name: 'exams', pk: 'exam_id' };
        submitData = {
          exam_id: mode === 'add' ? `E00${exams.length + 1}` : editData.exam_id,
          course_id: formData.course_id || 'C001',
          course_name: formData.course_name || '',
          exam_date: formData.exam_date || '',
          exam_time: formData.exam_time || '',
          duration_mins: Number(formData.duration_mins || 180),
          room_no: formData.room_no || '',
          max_marks: Number(formData.max_marks || 100),
          type: formData.type || ''
        };
      } else if (type === 'result') {
        tableInfo = { name: 'results', pk: 'result_id' };
        submitData = {
          result_id: mode === 'add' ? `R00${results.length + 1}` : editData.result_id,
          student_id: formData.student_id || 'S001',
          student_name: formData.student_name || '',
          exam_id: formData.exam_id || 'E001',
          exam_name: formData.exam_name || '',
          marks_obtained: Number(formData.marks_obtained || 0),
          max_marks: Number(formData.max_marks || 100),
          grade: formData.grade || '',
          pass_fail: formData.pass_fail || ''
        };
      }

      if (mode === 'add') {
        const { error } = await supabase.from(tableInfo.name).insert([submitData]);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(tableInfo.name).update(submitData).eq(tableInfo.pk, editData[tableInfo.pk]);
        if (error) throw error;
      }

      if (type === 'student') await fetchStudents();
      if (type === 'course') await fetchCourses();
      if (type === 'exam') await fetchExams();
      if (type === 'result') await fetchResults();
      
      closeModal();
    } catch (err) {
      showError(`Failed to save ${type}: ${err.message || ''}`);
    }
  };

  // --- Input Element Styling ---
  const inputClassName = "w-full bg-white/50 border border-white/70 rounded-xl px-4 py-2.5 text-sm focus:bg-white/80 focus:ring-2 focus:ring-indigo-300 focus:outline-none transition-all placeholder:text-slate-400 text-slate-700 shadow-sm";

  // --- Views ---

  const renderDashboard = () => {
    const passRate = results.length > 0 
      ? ((results.filter(r => r.pass_fail === 'Pass').length / results.length) * 100).toFixed(1) 
      : 0;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex items-center space-x-4 animate-fade-in opacity-0" style={{ animationDelay: '50ms' }}>
            <div className="p-3 bg-white/60 text-indigo-600 rounded-2xl border border-white/50 shadow-sm">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Students</p>
              <h3 className="text-2xl font-bold text-slate-800">{students.length}</h3>
            </div>
          </div>
          <div className="bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex items-center space-x-4 animate-fade-in opacity-0" style={{ animationDelay: '150ms' }}>
            <div className="p-3 bg-white/60 text-violet-600 rounded-2xl border border-white/50 shadow-sm">
              <FileText size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Scheduled Exams</p>
              <h3 className="text-2xl font-bold text-slate-800">{exams.length}</h3>
            </div>
          </div>
          <div className="bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex items-center space-x-4 animate-fade-in opacity-0" style={{ animationDelay: '250ms' }}>
            <div className="p-3 bg-white/60 text-emerald-600 rounded-2xl border border-white/50 shadow-sm">
              <Award size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Published Results</p>
              <h3 className="text-2xl font-bold text-slate-800">{results.length}</h3>
            </div>
          </div>
          <div className="bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex items-center space-x-4 animate-fade-in opacity-0" style={{ animationDelay: '350ms' }}>
            <div className="p-3 bg-white/60 text-amber-600 rounded-2xl border border-white/50 shadow-sm">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Overall Pass Rate</p>
              <h3 className="text-2xl font-bold text-slate-800">{passRate}%</h3>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTable = (columns, data, type) => {
    const filtered = data.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchQuery.toLowerCase())
      )
    );

    return (
      <div className="bg-white/50 backdrop-blur-sm rounded-2xl border border-white/60 overflow-hidden shadow-lg mt-6">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/30 text-slate-400 uppercase text-xs tracking-widest border-b border-white/40">
                {columns.map((col, idx) => (
                  <th key={idx} className="p-4 font-semibold whitespace-nowrap">{col.label}</th>
                ))}
                {['student', 'exam', 'result'].includes(type) && (
                  <th className="p-4 font-semibold text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="text-sm text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-12 text-center">
                    <div className="w-8 h-8 border-4 border-white/40 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : filtered.map((row, idx) => (
                <tr 
                  key={idx} 
                  className="even:bg-white/20 border-b border-white/40 hover:bg-white/70 transition-colors duration-150 animate-slide-in opacity-0"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="p-4 whitespace-nowrap">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                  {['student', 'exam', 'result'].includes(type) && (
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button onClick={() => openModal(type, 'edit', row)} className="text-indigo-500 hover:text-indigo-700 bg-white/50 hover:bg-white/80 p-2 rounded-lg transition-transform active-scale shadow-sm">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => confirmDelete(type, row[`${type}_id`])} className="text-rose-500 hover:text-rose-700 bg-white/50 hover:bg-white/80 p-2 rounded-lg transition-transform active-scale shadow-sm">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="p-8 text-center text-slate-500">
                    No results found matching "{searchQuery}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderStudents = () => renderTable([
    { label: 'ID', key: 'student_id', render: (r) => <span className="font-semibold text-slate-800">{r.student_id}</span> },
    { label: 'Name', key: 'name', render: (r) => <span className="font-semibold text-slate-800">{r.name}</span> },
    { label: 'Email', key: 'email', render: (r) => <span className="text-slate-500">{r.email}</span> },
    { label: 'Department', key: 'department' },
    { label: 'Sem', key: 'semester' },
    { label: 'CGPA', key: 'cgpa', render: (r) => <span className="font-bold text-slate-700 bg-white/60 border border-white/50 rounded-full px-2.5 py-0.5 text-xs">{r.cgpa}</span> }
  ], students, 'student');

  const renderCourses = () => renderTable([
    { label: 'Code', key: 'course_code', render: (r) => <span className="font-bold text-indigo-700 bg-indigo-100/80 border border-indigo-200 px-2.5 py-0.5 rounded-full text-xs">{r.course_code}</span> },
    { label: 'Course Name', key: 'course_name', render: (r) => <span className="font-semibold text-slate-800">{r.course_name}</span> },
    { label: 'Department', key: 'department', render: (r) => <span className="text-slate-600">{r.department}</span> },
    { label: 'Credits', key: 'credits' },
    { label: 'Faculty', key: 'faculty' }
  ], courses, 'course');

  const getExamBadge = (type) => {
    switch(type) {
      case 'Final': return <span className="bg-indigo-100/80 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">Final</span>;
      case 'Mid Term': return <span className="bg-amber-100/80 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">Mid Term</span>;
      default: return <span className="bg-sky-100/80 text-sky-700 border border-sky-200 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">{type}</span>;
    }
  };

  const renderExams = () => renderTable([
    { label: 'Exam ID', key: 'exam_id', render: (r) => <span className="font-semibold text-slate-800">{r.exam_id}</span> },
    { label: 'Course', key: 'course_name', render: (r) => <span className="font-semibold text-slate-800">{r.course_name}</span> },
    { label: 'Date', key: 'exam_date', render: (r) => <span className="text-slate-600">{r.exam_date}</span> },
    { label: 'Time', key: 'exam_time' },
    { label: 'Room', key: 'room_no' },
    { label: 'Marks', key: 'max_marks' },
    { label: 'Type', key: 'type', render: (r) => getExamBadge(r.type) }
  ], exams, 'exam');

  const renderResults = () => renderTable([
    { label: 'ID', key: 'result_id', render: (r) => <span className="font-semibold text-slate-800">{r.result_id}</span> },
    { label: 'Student', key: 'student_name', render: (r) => <span className="font-semibold text-slate-800">{r.student_name}</span> },
    { label: 'Exam', key: 'exam_name', render: (r) => <span className="text-slate-600">{r.exam_name}</span> },
    { label: 'Score', key: 'marks_obtained', render: (r) => <span className="font-medium text-slate-700">{r.marks_obtained}/{r.max_marks}</span> },
    { label: 'Grade', key: 'grade', render: (r) => <span className="font-bold text-slate-700 bg-white/60 border border-white/50 text-xs px-2.5 py-0.5 rounded-full">{r.grade}</span> },
    { label: 'Status', key: 'pass_fail', render: (r) => (
      r.pass_fail === 'Pass' 
        ? <span className="bg-emerald-100/80 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">Pass</span>
        : <span className="bg-rose-100/80 text-rose-600 border border-rose-200 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">Fail</span>
    )}
  ], results, 'result');

  const renderTimetable = () => (
    <div className="bg-white/50 backdrop-blur-sm rounded-2xl border border-white/60 overflow-hidden shadow-lg mt-6 divide-y divide-white/40">
      {exams.slice().sort((a,b) => new Date(a.exam_date) - new Date(b.exam_date)).map((exam, i) => (
        <div key={i} className="p-6 flex items-center justify-between hover:bg-white/70 transition-colors cursor-default animate-slide-in opacity-0" style={{ animationDelay: `${i * 50}ms` }}>
          <div className="flex items-center space-x-5">
            <div className="bg-white/60 text-indigo-600 border border-white/50 p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center min-w-[70px]">
              <span className="text-xs font-extrabold uppercase tracking-wide">{new Date(exam.exam_date).toLocaleString('default', { month: 'short' })}</span>
              <span className="text-2xl font-bold">{new Date(exam.exam_date).getDate()}</span>
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-800">{exam.course_name}</h4>
              <p className="text-sm text-slate-500 mt-1 flex items-center space-x-2">
                <span className="font-medium">{exam.exam_time}</span>
                <span>•</span>
                <span>{exam.duration_mins} mins</span>
                <span>•</span>
                <span>Room: <span className="font-medium">{exam.room_no}</span></span>
              </p>
            </div>
          </div>
          <div>{getExamBadge(exam.type)}</div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style>{globalStyles}</style>
      <div className="relative flex h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 font-sans text-slate-800 overflow-hidden">
        
        {/* Background Blobs */}
        <div className="absolute top-0 left-[-10%] w-[500px] h-[500px] bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob pointer-events-none"></div>
        <div className="absolute top-[10%] right-[-5%] w-[400px] h-[400px] bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>
        <div className="absolute -bottom-32 left-[20%] w-[600px] h-[600px] bg-sky-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000 pointer-events-none"></div>

        {/* Sidebar */}
        <aside className="w-64 bg-white/30 backdrop-blur-xl border-r border-white/40 flex flex-col z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
          <div className="p-6 border-b border-white/40">
            <div className="flex items-center space-x-3 text-indigo-700">
              <div className="bg-indigo-100/80 p-2.5 rounded-xl backdrop-blur-sm border border-indigo-200/50 shadow-sm">
                <GraduationCap size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight">UniManage</span>
            </div>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => { setActiveTab(tab.name); setSearchQuery(''); }}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 group active-scale ${
                    isActive 
                    ? 'bg-white/70 shadow-sm text-indigo-600 font-semibold border border-white/60' 
                    : 'text-slate-600 hover:bg-white/50 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  <Icon size={20} className={`group-hover:scale-110 transition-transform duration-200 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
          <div className="p-4 border-t border-white/40 bg-white/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100/80 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold shadow-sm">
                A
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">Admin User</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8 z-10 custom-scrollbar">
          <header className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{activeTab}</h1>
              <p className="text-slate-500 text-sm mt-1">Manage university {activeTab.toLowerCase()} and view records.</p>
            </div>
            
            <div className="flex items-center space-x-4">
              {activeTab !== 'Dashboard' && activeTab !== 'Timetable' && (
                <div className="relative group">
                  <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2.5 bg-white/40 backdrop-blur-md border border-white/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white/60 w-64 shadow-sm transition-all placeholder:text-slate-400 text-slate-700"
                  />
                </div>
              )}
              
              {['Students', 'Exams', 'Results'].includes(activeTab) && (
                <button 
                  onClick={() => openModal(activeTab.slice(0,-1).toLowerCase(), 'add')}
                  className="bg-indigo-600/90 backdrop-blur-md border border-indigo-400 hover:bg-indigo-600 hover:shadow-lg text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-all active-scale"
                >
                  <Plus size={18} />
                  <span>Add {activeTab.slice(0,-1)}</span>
                </button>
              )}
            </div>
          </header>

          <div key={activeTab} className="page-transition opacity-0 min-h-full pb-10">
            {activeTab === 'Dashboard' && renderDashboard()}
            {activeTab === 'Students' && renderStudents()}
            {activeTab === 'Courses' && renderCourses()}
            {activeTab === 'Exams' && renderExams()}
            {activeTab === 'Results' && renderResults()}
            {activeTab === 'Timetable' && renderTimetable()}
          </div>
        </main>

        {/* Forms Modal */}
        {modalState.isOpen && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-[fadeIn_0.2s_ease-out_forwards]">
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl w-full max-w-md overflow-hidden animate-[scaleIn_0.2s_ease-out_forwards]">
              <div className="flex justify-between items-center p-6 border-b border-white/40">
                <h3 className="text-lg font-bold text-slate-800 capitalize">
                  {modalState.mode} {modalState.type}
                </h3>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 bg-white/50 hover:bg-white/80 p-2 rounded-full transition-all active-scale shadow-sm">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-5">
                {modalState.type === 'student' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Name</label>
                      <input required type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className={inputClassName} placeholder="Full Name" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Email</label>
                      <input required type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className={inputClassName} placeholder="Email Address" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Department</label>
                        <input required type="text" value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} className={inputClassName} placeholder="Dept" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Semester</label>
                        <input required type="number" min="1" max="8" value={formData.semester || ''} onChange={e => setFormData({...formData, semester: e.target.value})} className={inputClassName} placeholder="Sem" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">CGPA</label>
                      <input required type="number" step="0.1" min="0" max="10" value={formData.cgpa || ''} onChange={e => setFormData({...formData, cgpa: e.target.value})} className={inputClassName} placeholder="0.0" />
                    </div>
                  </>
                )}
                {modalState.type === 'exam' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Course Name</label>
                      <input required type="text" value={formData.course_name || ''} onChange={e => setFormData({...formData, course_name: e.target.value})} className={inputClassName} placeholder="Course Name" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Date</label>
                        <input required type="date" value={formData.exam_date || ''} onChange={e => setFormData({...formData, exam_date: e.target.value})} className={inputClassName} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Time</label>
                        <input required type="text" placeholder="10:00 AM" value={formData.exam_time || ''} onChange={e => setFormData({...formData, exam_time: e.target.value})} className={inputClassName} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Room No</label>
                        <input required type="text" value={formData.room_no || ''} onChange={e => setFormData({...formData, room_no: e.target.value})} className={inputClassName} placeholder="Room Code" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Type</label>
                        <select required value={formData.type || ''} onChange={e => setFormData({...formData, type: e.target.value})} className={inputClassName}>
                          <option value="">Select</option>
                          <option value="Final">Final</option>
                          <option value="Mid Term">Mid Term</option>
                          <option value="Quiz">Quiz</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {modalState.type === 'result' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Student Name</label>
                      <input required type="text" value={formData.student_name || ''} onChange={e => setFormData({...formData, student_name: e.target.value})} className={inputClassName} placeholder="Student Name" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Exam Name</label>
                      <input required type="text" value={formData.exam_name || ''} onChange={e => setFormData({...formData, exam_name: e.target.value})} className={inputClassName} placeholder="Exam Name" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Marks Obtained</label>
                        <input required type="number" value={formData.marks_obtained || ''} onChange={e => setFormData({...formData, marks_obtained: e.target.value})} className={inputClassName} placeholder="0" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Max Marks</label>
                        <input required type="number" value={formData.max_marks || ''} onChange={e => setFormData({...formData, max_marks: e.target.value})} className={inputClassName} placeholder="100" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Grade</label>
                        <input required type="text" value={formData.grade || ''} onChange={e => setFormData({...formData, grade: e.target.value})} className={inputClassName} placeholder="A+" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Status</label>
                        <select required value={formData.pass_fail || ''} onChange={e => setFormData({...formData, pass_fail: e.target.value})} className={inputClassName}>
                          <option value="">Select</option>
                          <option value="Pass">Pass</option>
                          <option value="Fail">Fail</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
                <div className="pt-4 border-t border-white/40 flex justify-end space-x-3">
                  <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white/50 hover:bg-white/80 rounded-xl transition-all shadow-sm active-scale">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600/90 border border-indigo-400 hover:bg-indigo-600 rounded-xl transition-all shadow-sm active-scale">Save {modalState.type}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-[fadeIn_0.2s_ease-out_forwards]">
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/60 shadow-2xl w-full max-w-sm p-8 text-center animate-[scaleIn_0.2s_ease-out_forwards]">
              <div className="w-14 h-14 rounded-full bg-rose-100/80 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-5 shadow-sm">
                <AlertCircle size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Delete {deleteConfirm.type}?</h3>
              <p className="text-sm text-slate-500 mb-6">Are you sure you want to delete this {deleteConfirm.type}? This action cannot be undone.</p>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setDeleteConfirm({ isOpen: false, type: '', id: null })} 
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white/50 hover:bg-white/80 rounded-xl transition-all shadow-sm active-scale"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDelete} 
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-rose-500/90 border border-rose-400 hover:bg-rose-500 rounded-xl transition-all shadow-sm active-scale"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error Toast */}
        {errorToast && (
          <div className="fixed bottom-6 right-6 bg-rose-500 text-white px-4 py-2 rounded-xl shadow-lg z-50 animate-[fadeIn_0.2s_ease-out_forwards] pointer-events-none">
            {errorToast}
          </div>
        )}

      </div>
    </>
  );
}
