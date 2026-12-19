function selectLoginRole(role) {
  currentRole = role;
  ['student', 'teacher', 'hm', 'meo', 'deo', 'owner'].forEach(r => {
    document.getElementById('tab-' + r).classList.toggle('active', r === role);
  });
  const labelMap = {
    student: 'Student Login ID (UID)',
    teacher: 'Teacher Login ID (UID)',
    hm: 'Headmaster (HM) Login ID',
    meo: 'MEO Login ID',
    deo: 'DEO Login ID',
    owner: 'Owner Login ID'
  };
  document.getElementById('uidLabel').textContent = labelMap[role];
}

async function handleLogin(e) {
  e.preventDefault();
  const uid = document.getElementById('loginUid').value.trim();
  const pw = document.getElementById('loginPassword').value.trim();

  if (currentRole === 'owner') {
    if (uid === OWNER_UID && pw === OWNER_PASS) {
      currentUser = { role: 'owner', name: 'Savyasachi (Owner)' };
      openDashboard('owner');
    } else { showToast('Invalid Owner ID or Password'); }
    return;
  }

  if (['hm', 'meo', 'deo'].includes(currentRole)) {
    const { data, error } = await sb.from('officials').select('*').eq('role', currentRole).eq('official_uid', uid).eq('password', pw).maybeSingle();
    if (error || !data) { showToast(`Invalid ${currentRole.toUpperCase()} ID or Password`); return; }
    currentUser = { role: currentRole, ...data };
    openDashboard('official');
    return;
  }

  if (currentRole === 'teacher') {
    const { data, error } = await sb.from('teachers').select('*').eq('teacher_uid', uid).eq('password', pw).maybeSingle();
    if (error || !data) { showToast('Invalid Teacher UID or Password'); return; }
    currentUser = { role: 'teacher', ...data };
    openDashboard('teacher');
    return;
  }

  if (currentRole === 'student') {
    const { data, error } = await sb.from('students').select('*').eq('student_uid', uid).eq('password', pw).maybeSingle();
    if (error || !data) { showToast('Invalid Student UID or Password'); return; }
    currentUser = { role: 'student', ...data };
    openDashboard('student');
  }
}

function openDashboard(role) {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('userHeaderInfo').classList.remove('hidden');

  if (role === 'student') {
    document.getElementById('studentView').classList.remove('hidden');
    document.getElementById('loggedUserLabel').textContent = `${currentUser.student_name} (${currentUser.student_uid})`;
    document.getElementById('stuWelcome').textContent = `नमस्ते, ${currentUser.student_name}!`;
    document.getElementById('stuMeta').textContent = `${currentUser.class_name} (Sec ${currentUser.section || 'A'}) • ${currentUser.school_name}, ${currentUser.mandal}`;
    updateStudentStatBar();
    initThrillingStudentExperience();
    renderDailyTasks();
    renderDuoUnits();
    renderPschoolGrid();
    renderBuiltInReadingCards();
    loadStudentData();
  } else if (role === 'official') {
    document.getElementById('officialView').classList.remove('hidden');
    document.getElementById('loggedUserLabel').textContent = `${currentUser.official_name} (${currentUser.role.toUpperCase()})`;
    document.getElementById('offWelcome').textContent = `Welcome, ${currentUser.official_name} (${currentUser.role.toUpperCase()})`;
    const scopeText = currentUser.role === 'hm'
      ? `School: ${currentUser.school_name} • Mandal: ${currentUser.mandal}, ${currentUser.district}`
      : currentUser.role === 'meo'
        ? `Mandal: ${currentUser.mandal} • District: ${currentUser.district}, ${currentUser.state}`
        : `District: ${currentUser.district} • State: ${currentUser.state}`;
    document.getElementById('offMeta').textContent = `Jurisdiction: ${scopeText}`;
    document.getElementById('offScopeBadge').textContent = `${currentUser.role.toUpperCase()} Jurisdiction`;
    loadOfficialData();
  } else if (role === 'teacher') {
    document.getElementById('teacherView').classList.remove('hidden');
    document.getElementById('loggedUserLabel').textContent = `${currentUser.teacher_name} (${currentUser.teacher_uid})`;
    document.getElementById('tchWelcome').textContent = `Welcome, ${currentUser.teacher_name}`;
    document.getElementById('tchMeta').textContent = `${currentUser.school_name} • ${currentUser.board || 'Board not specified'} • ${currentUser.mandal}, ${currentUser.district}, ${currentUser.state}`;
    renderSectionSummary();
    refreshBulkSectionDropdown();
    loadTeacherData();
  } else if (role === 'owner') {
    document.getElementById('ownerView').classList.remove('hidden');
    document.getElementById('loggedUserLabel').textContent = 'Owner Admin (Full Rights)';
    onStudyMaterialTypeChange();
    loadOwnerData();
  }
}

function logout() {
  if (typeof stopLightningChallenge === 'function') stopLightningChallenge(false);
  currentUser = null;
  ['studentView', 'officialView', 'teacherView', 'ownerView', 'userHeaderInfo'].forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById('loginView').classList.remove('hidden');
  document.getElementById('loginPassword').value = '';
}