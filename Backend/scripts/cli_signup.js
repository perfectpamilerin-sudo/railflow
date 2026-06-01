(async () => {
  try {
    const email = `cli+${Date.now()}@example.com`;
    const payload = {
      fullName: 'CLI Signup',
      email,
      password: 'Password123!',
      phone: '+14155550142',
      country: 'US'
    };

    const res = await fetch('http://localhost:5000/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    console.log('STATUS', res.status);
    console.log(text);
  } catch (err) {
    console.error('ERROR', err);
  }
})();
