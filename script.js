// ---------- PAGE SWITCH ----------
function showLogin() {
  document.getElementById("register-page").style.display = "none";
  document.getElementById("login-page").style.display = "block";
}
function showRegister() {
  document.getElementById("register-page").style.display = "block";
  document.getElementById("login-page").style.display = "none";
}

// ---------- PASSWORD TOGGLE ----------
function toggleRegisterPass() {
  let p1 = document.getElementById("reg-pass");
  let p2 = document.getElementById("reg-cpass");
  p1.type = p1.type === "password" ? "text" : "password";
  p2.type = p2.type === "password" ? "text" : "password";
}
function toggleLoginPass() {
  let p = document.getElementById("login-pass");
  p.type = p.type === "password" ? "text" : "password";
}

// ---------- REGISTER ----------
document.getElementById("register-form").addEventListener("submit", function(e){
  e.preventDefault();

  let first = document.getElementById("reg-first").value;
  let last  = document.getElementById("reg-last").value;
  let email = document.getElementById("reg-email").value;
  let pass  = document.getElementById("reg-pass").value;
  let cpass = document.getElementById("reg-cpass").value;

  if(pass !== cpass){
    alert("Passwords do not match");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  // check email exist
  if(users.some(u => u.email === email)){
    alert("Email already registered!");
    return;
  }

  users.push({ first, last, email, pass, tasks: [] });

  localStorage.setItem("users", JSON.stringify(users));

  alert("Registered Successfully!");
  showLogin();
});

// ---------- LOGIN ----------
document.getElementById("login-form").addEventListener("submit", function(e){
  e.preventDefault();

  let email = document.getElementById("login-email").value;
  let pass  = document.getElementById("login-pass").value;

  let users = JSON.parse(localStorage.getItem("users")) || [];
  
  let found = users.find(u => u.email === email && u.pass === pass);

  if(!found){
    alert("Invalid email or password!");
    return;
  }

  localStorage.setItem("currentUser", email);
  loadTasks();
  openTaskPage();
});

// ---------- SHOW TASK PAGE ----------
function openTaskPage(){
  document.getElementById("login-page").style.display = "none";
  document.getElementById("register-page").style.display = "none";
  document.getElementById("task-page").style.display = "block";
}

// ---------- LOGOUT ----------
document.getElementById("logout-btn").onclick = function(){
  localStorage.removeItem("currentUser");
  location.reload();
};

// ---------- TASKS ----------
let modal = document.getElementById("modal-backdrop");
let openAdd = document.getElementById("open-add");
let cancelBtn = document.getElementById("cancel-btn");

// open modal
openAdd.onclick = function(){
  modal.style.display = "block";
  document.getElementById("modal-title").innerText = "Add Task";
  document.getElementById("task-id").value = "";
  document.getElementById("task-title").value = "";
  document.getElementById("task-desc").value = "";
};

// close modal
cancelBtn.onclick = function(){
  modal.style.display = "none";
};

// SAVE TASK
document.getElementById("task-form").addEventListener("submit", function(e){
  e.preventDefault();

  let id = document.getElementById("task-id").value;
  let title = document.getElementById("task-title").value;
  let desc = document.getElementById("task-desc").value;

  let email = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("users"));
  let user = users.find(u => u.email === email);

  if(id){ 
    // update
    let t = user.tasks.find(t => t.id == id);
    t.title = title;
    t.desc = desc;
  }
  else {
    // new
    user.tasks.push({
      id: Date.now(),
      title,
      desc,
      done: false
    });
  }

  localStorage.setItem("users", JSON.stringify(users));
  modal.style.display = "none";
  loadTasks();
});

// LOAD TASKS
function loadTasks(){
  let email = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("users"));
  let user = users.find(u => u.email === email);

  let pending = user.tasks.filter(t => !t.done);
  let completed = user.tasks.filter(t => t.done);

  document.getElementById("pending-count").innerText = pending.length;
  document.getElementById("completed-count").innerText = completed.length;

  let pList = document.getElementById("pending-list");
  let cList = document.getElementById("completed-list");

  pList.innerHTML = "";
  cList.innerHTML = "";

  pending.forEach(t => {
    pList.innerHTML += taskHTML(t);
  });

  completed.forEach(t => {
    cList.innerHTML += taskHTML(t);
  });
}

// HTML TEMPLATE FOR TASK
function taskHTML(t){
  return `
    <li class="task-item">
      <strong>${t.title}</strong>
      <p>${t.desc}</p>

      <div class="task-actions">
        <button class="small" onclick="toggleDone(${t.id})">✓</button>
        <button class="small" onclick="editTask(${t.id})">Edit</button>
        <button class="small" onclick="deleteTask(${t.id})">Delete</button>
      </div>
    </li>
  `;
}

// TOGGLE DONE
function toggleDone(id){
  let email = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("users"));
  let user = users.find(u => u.email === email);

  let t = user.tasks.find(x => x.id == id);
  t.done = !t.done;

  localStorage.setItem("users", JSON.stringify(users));
  loadTasks();
}

// EDIT
function editTask(id){
  let email = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("users"));
  let user = users.find(u => u.email === email);

  let t = user.tasks.find(x => x.id == id);

  modal.style.display = "block";
  document.getElementById("modal-title").innerText = "Edit Task";

  document.getElementById("task-id").value = id;
  document.getElementById("task-title").value = t.title;
  document.getElementById("task-desc").value = t.desc;
}

// DELETE TASK
function deleteTask(id){
  let email = localStorage.getItem("currentUser");
  let users = JSON.parse(localStorage.getItem("users"));
  let user = users.find(u => u.email === email);

  user.tasks = user.tasks.filter(t => t.id != id);

  localStorage.setItem("users", JSON.stringify(users));
  loadTasks();
}
