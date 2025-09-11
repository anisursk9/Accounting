import React, { useEffect, useState } from 'react';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ type: 'income', description: '', customerName: '', items: '', rate: '', total: '' });
  const [customers, setCustomers] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetch('http://localhost:3001/api/customers')
      .then(res => res.json())
      .then(setCustomers);
  }, []);

  useEffect(() => {
    const url = `http://localhost:3001/api/transactions`;
    fetch(url)
      .then(res => res.json())
      .then(setTransactions);
  }, []);

  const handleCustomerNameInput = e => {
    const typedName = e.target.value;
    const filtered = customers.filter(c => c.name.toLowerCase().includes(typedName.trim().toLowerCase()));
    setSuggestions(filtered);
    setShowSuggestions(!!typedName && filtered.length > 0);
    const matchedCustomer = customers.find(c => c.name.trim().toLowerCase() === typedName.trim().toLowerCase());
    setForm({
      ...form,
      customerName: typedName,
      mobile: matchedCustomer ? matchedCustomer.phone : ''
    });
  };

  const handleSuggestionClick = customer => {
    setForm({
      ...form,
      customerName: customer.name,
      mobile: customer.phone
    });
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleBlur = () => {
    setTimeout(() => setShowSuggestions(false), 100); // Delay to allow click
  };

  const handleChange = e => {
    const { name, value } = e.target;
    let newForm = { ...form, [name]: value };
    if (name === 'items' || name === 'rate') {
      const items = name === 'items' ? value : newForm.items;
      const rate = name === 'rate' ? value : newForm.rate;
      if (items && rate) {
        newForm.total = parseFloat(items) * parseFloat(rate);
      }
    }
    setForm(newForm);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    // Only send required fields
    const payload = {
      customerName: form.customerName,
      items: form.items,
      rate: form.rate,
      total: form.total,
      description: form.description
    };
    try {
      const res = await fetch('http://localhost:3001/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message || 'Failed to add transaction');
        return;
      }
      const tx = await res.json();
      setTransactions([...transactions, tx]);
      setSuccess('Transaction added successfully!');
      setForm({ type: 'income', description: '', customerName: '', items: '', rate: '', total: '' });
    } catch (err) {
      setError('Network error or server not reachable');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)', padding: '40px 0' }}>
      <h2 style={{ textAlign: 'center', marginBottom: 32, color: '#007bff', letterSpacing: 2 }}>Transactions</h2>
      <form onSubmit={handleSubmit} style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: 'row', gap: 24, alignItems: 'flex-end', background: '#fff', borderRadius: 12, boxShadow: '0 2px 16px rgba(0,0,0,0.08)', padding: 24 }}>
        <div style={{ minWidth: 160 }}>
          <label htmlFor="customerName" style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Customer Name</label>
          <input
            id="customerName"
            name="customerName"
            placeholder="Customer Name"
            value={form.customerName}
            onChange={handleCustomerNameInput}
            onBlur={handleBlur}
            onFocus={() => setShowSuggestions(suggestions.length > 0)}
            autoComplete="off"
            required
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc' }}
          />
          {showSuggestions && (
            <ul style={{ position: 'absolute', left: 0, right: 0, top: '100%', background: '#fff', border: '1px solid #ccc', zIndex: 10, listStyle: 'none', margin: 0, padding: 0, maxHeight: 150, overflowY: 'auto', borderRadius: 0 }}>
              {suggestions.map(c => (
                <li key={c.id} style={{ padding: '8px', cursor: 'pointer' }} onMouseDown={() => handleSuggestionClick(c)}>
                  {c.name}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div style={{ minWidth: 140 }}>
          <label htmlFor="mobile" style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Mobile Number</label>
          <input id="mobile" name="mobile" placeholder="Mobile Number" value={form.mobile || ''} readOnly style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', background: '#f8f9fa' }} />
        </div>
        <div style={{ minWidth: 100 }}>
          <label htmlFor="items" style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Items</label>
          <input id="items" name="items" placeholder="Items" value={form.items} onChange={handleChange} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc' }} />
        </div>
        <div style={{ minWidth: 100 }}>
          <label htmlFor="rate" style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Rate</label>
          <input id="rate" name="rate" placeholder="Rate" value={form.rate} onChange={handleChange} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc' }} />
        </div>
        <div style={{ minWidth: 120 }}>
          <label htmlFor="total" style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Total</label>
          <input id="total" name="total" placeholder="Total" value={form.total} onChange={handleChange} readOnly style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', background: '#f8f9fa' }} />
        </div>
        <div style={{ minWidth: 180 }}>
          <label htmlFor="description" style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Description</label>
          <input id="description" name="description" placeholder="Description" value={form.description} onChange={handleChange} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc' }} />
        </div>
        <button type="submit" style={{ padding: '10px 24px', background: '#007bff', color: '#fff', border: 'none', borderRadius: 6, height: 48, fontWeight: 600, fontSize: 16 }}>Add Transaction</button>
      </form>
      {error && <div style={{ color: 'red', textAlign: 'center', marginTop: 16 }}>{error}</div>}
      {success && <div style={{ color: 'green', textAlign: 'center', marginTop: 16 }}>{success}</div>}
      <ul style={{ maxWidth: 900, margin: '32px auto 0', background: '#fff', borderRadius: 12, boxShadow: '0 2px 16px rgba(0,0,0,0.08)', padding: 24 }}>
        {transactions.map(tx => (
          <li key={tx.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee', fontSize: 16 }}>
            {tx.customerName} | Items: {tx.items} | Rate: {tx.rate} | Total: {tx.total} - {tx.description}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Transactions;
