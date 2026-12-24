const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/dogzy_api/';

async function postForm(endpoint, params) {
  const body = new URLSearchParams(params);
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  if (!res.ok) {
    throw new Error(`Server error (${res.status})`);
  }
  return res.json();
}

export const dogzyApi = {
  login(email, password) {
    return postForm('login.php', {
      email: email.trim(),
      password,
    });
  },

  signup(payload) {
    return postForm('signup.php', {
      full_name: payload.fullName,
      email: payload.email.trim(),
      password: payload.password,
      mobile: payload.mobile,
      pet_name: payload.petName,
      pet_age: payload.petAge,
      pet_breed: payload.petBreed,
      pet_weight: payload.petWeight,
    });
  },

  getProfile(email) {
    return postForm('get_Profile.php', { email });
  },

  async updateProfile(params, imageFile) {
    const formData = new FormData();
    Object.entries(params).forEach(([key, val]) => {
      formData.append(key, val ?? '');
    });
    if (imageFile) {
      formData.append('profile_image', imageFile, 'profile.jpg');
    }

    const res = await fetch(`${BASE_URL}update_profile.php`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      throw new Error(`Server error (${res.status})`);
    }
    return res.json();
  },

  deleteAccount(email) {
    return postForm('delete_account.php', { email });
  },

  async getDietPlan(breed) {
    const res = await fetch(
      `${BASE_URL}get_diet_plan.php?breed=${encodeURIComponent(breed)}`
    );
    if (!res.ok) {
      throw new Error(`Server error (${res.status})`);
    }
    return res.json();
  },

  async getHealthRecords(email) {
    const res = await fetch(
      `${BASE_URL}get_health_records.php?email=${encodeURIComponent(email)}`
    );
    if (!res.ok) {
      throw new Error(`Server error (${res.status})`);
    }
    return res.json();
  },

  saveHealthRecord({ email, diseaseName, likelihood, symptoms, precautions }) {
    return postForm('save_health_record.php', {
      email,
      disease_name: diseaseName,
      likelihood: String(likelihood),
      symptoms: JSON.stringify(symptoms),
      precautions: JSON.stringify(precautions),
    });
  },
};
