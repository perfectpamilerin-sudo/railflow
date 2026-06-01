(async () => {
  try {
    const api = 'http://localhost:5000/api/v1';
    const email = `cli+${Date.now()}@example.com`;
    const signup = await fetch(`${api}/auth/signup`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'CLI E2E', email, password: 'Password123!', phone: '+14155550142', country: 'US' }),
    });
    const signupJson = await signup.json();
    console.log('SIGNUP', signup.status, JSON.stringify(signupJson, null, 2));
    const token = signupJson.data?.token;
    if (!token) throw new Error('No token from signup');

    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    // Create recipient
    const recipRes = await fetch(`${api}/recipients`, { method: 'POST', headers, body: JSON.stringify({ fullName: 'Test Recipient', country: 'US', currency: 'USD', payoutMethod: 'stablecoin', accountNumber: '12345678', bankName: 'Test Bank' }) });
    const recipJson = await recipRes.json();
    console.log('RECIPIENT', recipRes.status, JSON.stringify(recipJson, null, 2));
    const recipientId = recipJson.data?.id || (recipJson.data && recipJson.data[0] && recipJson.data[0].id);
    if (!recipientId) {
      throw new Error('No recipient id');
    }

    // Create quote
    const quotePayload = { fromCurrency: 'USD', toCurrency: 'USD', amount: 10.0, recipientCountry: 'US', payoutMethod: 'stablecoin' };
    const quoteRes = await fetch(`${api}/quotes`, { method: 'POST', headers, body: JSON.stringify(quotePayload) });
    const quoteJson = await quoteRes.json();
    console.log('QUOTE', quoteRes.status, JSON.stringify(quoteJson, null, 2));
    const quoteId = quoteJson.data?.id;
    if (!quoteId) throw new Error('No quote id');

      // Fund wallet so transfer can proceed
      const fundRes = await fetch(`${api}/wallets/fund`, { method: 'POST', headers, body: JSON.stringify({ currency: 'USD', amount: 100, provider: 'mock_stablecoin' }) });
      const fundJson = await fundRes.json();
      console.log('FUND', fundRes.status, JSON.stringify(fundJson, null, 2));
    // Create transfer
    const transferPayload = { quoteId, recipientId, purpose: 'other', note: 'e2e test' };
    const transferRes = await fetch(`${api}/transfers`, { method: 'POST', headers, body: JSON.stringify(transferPayload) });
    const transferJson = await transferRes.json();
    console.log('TRANSFER', transferRes.status, JSON.stringify(transferJson, null, 2));

  } catch (err) {
    console.error('ERROR', err);
  }
})();
