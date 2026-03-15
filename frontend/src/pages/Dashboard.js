import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#0052cc','#00875a','#6554c0','#ff5630','#ff8b00','#36b37e','#00b8d9'];

export default function Dashboard() {
  const [boards, setBoards] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', description:'', color: COLORS[0] });
  const navigate = useNavigate();

  const fetchBoards = async () => {
    const res = await axios.get('/api/boards');
    setBoards(res.data);
  };

  useEffect(() => { fetchBoards(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await axios.post('/api/boards', form);
    setShowModal(false);
    setForm({ name:'', description:'', color: COLORS[0] });
    fetchBoards();
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Delete this board and all its tasks?')) {
      await axios.delete(`/api/boards/${id}`);
      fetchBoards();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Boards</h1>
      </div>
      <div className="boards-grid">
        {boards.map(b => (
          <div key={b._id} className="board-card" style={{background: b.color}} onClick={() => navigate(`/board/${b._id}`)}>
            <button className="delete-board" onClick={e => handleDelete(e, b._id)}>✕</button>
            <h3>{b.name}</h3>
            {b.description && <p>{b.description}</p>}
          </div>
        ))}
        <div className="add-board-card" onClick={() => setShowModal(true)}>+ Create new board</div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create Board</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group"><label>Board Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Sprint 1" required /></div>
              <div className="form-group"><label>Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Optional" /></div>
              <div className="form-group">
                <label>Color</label>
                <div style={{display:'flex',gap:8,marginTop:4}}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setForm({...form,color:c})} style={{width:28,height:28,borderRadius:'50%',background:c,cursor:'pointer',border: form.color===c ? '3px solid #172b4d' : '3px solid transparent'}} />
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
