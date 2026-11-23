import { useEffect, useMemo, useState } from 'react';

const API_BASE_URL = 'http://localhost:8080';
const emptyForm = {
  name: '',
  phoneNumber: '',
  email: '',
  address: '',
  memo: '',
};

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.fieldErrors?.length
      ? data.fieldErrors.map((error) => `${error.field}: ${error.message}`).join(', ')
      : data?.message || '요청 처리 중 오류가 발생했습니다.';
    throw new Error(message);
  }

  return data;
}

function App() {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = useMemo(() => editingId !== null, [editingId]);

  const loadContacts = async (searchKeyword = keyword) => {
    setLoading(true);
    setError('');

    try {
      const trimmedKeyword = searchKeyword.trim();
      const path = trimmedKeyword
        ? `/api/contacts/search?keyword=${encodeURIComponent(trimmedKeyword)}`
        : '/api/contacts';
      const data = await request(path, { method: 'GET' });
      setContacts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const path = isEditing ? `/api/contacts/${editingId}` : '/api/contacts';
      await request(path, {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      resetForm();
      await loadContacts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (contact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name || '',
      phoneNumber: contact.phoneNumber || '',
      email: contact.email || '',
      address: contact.address || '',
      memo: contact.memo || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteContact = async (id) => {
    const confirmed = window.confirm('연락처를 삭제할까요?');
    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await request(`/api/contacts/${id}`, { method: 'DELETE' });
      await loadContacts();
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    loadContacts();
  };

  return (
    <main className="app">
      <header className="page-header">
        <div>
          <p className="eyebrow">contacts-backend</p>
          <h1>주소록</h1>
        </div>
        <span className="server-status">API {API_BASE_URL}</span>
      </header>

      <section className="toolbar" aria-label="검색">
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="이름 또는 전화번호 검색"
          />
          <button type="submit" disabled={loading}>검색</button>
          <button type="button" className="secondary" onClick={() => {
            setKeyword('');
            loadContacts('');
          }}>
            초기화
          </button>
        </form>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="content-grid">
        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>{isEditing ? '연락처 수정' : '연락처 등록'}</h2>
          <label>
            이름
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            전화번호
            <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} required />
          </label>
          <label>
            이메일
            <input name="email" type="email" value={form.email} onChange={handleChange} />
          </label>
          <label>
            주소
            <input name="address" value={form.address} onChange={handleChange} />
          </label>
          <label>
            메모
            <textarea name="memo" value={form.memo} onChange={handleChange} rows="4" />
          </label>
          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {isEditing ? '수정 저장' : '등록'}
            </button>
            {isEditing && (
              <button type="button" className="secondary" onClick={resetForm}>
                취소
              </button>
            )}
          </div>
        </form>

        <section className="list-section">
          <div className="list-header">
            <h2>연락처 목록</h2>
            {loading && <span className="loading">불러오는 중...</span>}
          </div>

          {!loading && contacts.length === 0 ? (
            <div className="empty-state">표시할 연락처가 없습니다.</div>
          ) : (
            <div className="contact-list">
              {contacts.map((contact) => (
                <article className="contact-card" key={contact.id}>
                  <div className="contact-main">
                    <h3>{contact.name}</h3>
                    <p>{contact.phoneNumber}</p>
                  </div>
                  <dl>
                    <div>
                      <dt>이메일</dt>
                      <dd>{contact.email || '-'}</dd>
                    </div>
                    <div>
                      <dt>주소</dt>
                      <dd>{contact.address || '-'}</dd>
                    </div>
                    <div>
                      <dt>메모</dt>
                      <dd>{contact.memo || '-'}</dd>
                    </div>
                  </dl>
                  <div className="card-actions">
                    <button type="button" className="secondary" onClick={() => startEdit(contact)}>
                      수정
                    </button>
                    <button type="button" className="danger" onClick={() => deleteContact(contact.id)}>
                      삭제
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default App;
