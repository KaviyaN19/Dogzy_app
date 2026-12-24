const http = require('http');

function startMockBackend(port = 8089) {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '').split('?')[0];
    res.setHeader('Content-Type', 'application/json');

    let payload = { status: true, message: 'OK' };

    if (urlPath.endsWith('login.php')) {
      payload = { status: true, message: 'Login successful' };
    } else if (urlPath.endsWith('signup.php')) {
      payload = { status: true, message: 'Registration successful' };
    } else if (urlPath.endsWith('get_Profile.php') || urlPath.endsWith('get_profile.php')) {
      payload = {
        status: true,
        data: {
          full_name: 'Kaviya',
          email: 'kaviya@gmail.com',
          mobile: '9876543210',
          pet_name: 'Buddy',
          pet_age: 3,
          pet_weight: '18 kg',
          pet_breed: 'Golden Retriever',
          profile_image: null,
        },
      };
    } else if (urlPath.endsWith('get_diet_plan.php')) {
      payload = {
        status: true,
        breed: 'Golden Retriever',
        portion_guide: '2 to 2.5 cups daily split into two meals.',
        portion_details: ['Morning: 1.25 cups', 'Evening: 1.25 cups'],
        recommended_foods: ['Lean chicken', 'Salmon', 'Brown rice'],
        foods_to_avoid: ['Chocolate', 'Grapes', 'Onions'],
      };
    } else if (urlPath.endsWith('get_health_records.php')) {
      payload = {
        status: true,
        data: [
          {
            disease_name: 'Healthy',
            likelihood: 98.5,
            symptoms: ['Clear skin', 'Normal coat'],
            precautions: ['Maintain regular grooming'],
            created_at: '2026-12-20 10:00:00',
          },
        ],
      };
    } else if (urlPath.endsWith('save_health_record.php')) {
      payload = { status: true, message: 'Health record saved' };
    } else if (urlPath.endsWith('update_profile.php')) {
      payload = { status: true, message: 'Profile updated' };
    } else if (urlPath.endsWith('delete_account.php')) {
      payload = { status: true, message: 'Account deleted' };
    } else if (urlPath.endsWith('forgot_password.php')) {
      payload = { status: true, message: 'Password updated' };
    } else {
      res.statusCode = 404;
      payload = { status: false, message: 'Unknown endpoint' };
    }

    res.end(JSON.stringify(payload));
  });

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

if (require.main === module) {
  const port = Number(process.env.MOCK_PORT || 8089);
  startMockBackend(port).then(() => {
    console.log(`Mock PHP backend listening on http://127.0.0.1:${port}`);
  });
}

module.exports = { startMockBackend };
