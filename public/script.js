import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signOut,
  deleteUser, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { Quiz } from './questions.js';

let authInitialized = false;

const showModal = (title, message, type = 'info', extraContent = '', buttonText = 'OK', callback = null) => {
  const modal = document.getElementById('customModal');
  if (!modal) return;
  const modalTitle = modal.querySelector('#modalTitle');
  const modalMessage = modal.querySelector('#modalMessage');
  const modalExtraContent = modal.querySelector('#modalExtraContent');
  const modalBtn = modal.querySelector('#modalBtn');
  const modalClose = modal.querySelector('#modalClose');
  const modalFooter = modal.querySelector('.modal-footer');
  modalTitle && (modalTitle.textContent = title);
  modalMessage && (modalMessage.textContent = message);
  if (modalExtraContent) modalExtraContent.innerHTML = extraContent;
  if (modalBtn) {
    modalBtn.textContent = buttonText;
    modalBtn.className = 'modal-button';
    modalBtn.classList.toggle('success', type === 'success');
    modalBtn.classList.toggle('error', type === 'error');
    modalBtn.onclick = () => {
      modal.style.display = 'none';
      if (callback) callback();
      if (modalFooter) modalFooter.innerHTML = '';
    };
  }
  if (modalClose) {
    modalClose.onclick = () => {
      modal.style.display = 'none';
      if (callback) callback();
      if (modalFooter) modalFooter.innerHTML = '';
    };
  }
  const outsideHandler = (event) => {
    if (event.target === modal) {
      modal.style.display = 'none';
      if (callback) callback();
      modal.removeEventListener('click', outsideHandler);
      if (modalFooter) modalFooter.innerHTML = '';
    }
  };
  modal.removeEventListener('click', outsideHandler);
  modal.addEventListener('click', outsideHandler);
  modal.style.display = 'block';
};

const showErrorModal = (message) => {
  showModal('Error', message, 'error');
};

const showSuccessModal = (title, message, extraContent = '', buttonText = 'OK', callback = null) => {
  showModal(title, message, 'success', extraContent, buttonText, callback);
};

const showConfirmModal = (message, onConfirm, onCancel = null) => {
  const modal = document.getElementById('customModal');
  if (!modal) return;
  const modalTitle = modal.querySelector('#modalTitle');
  const modalMessage = modal.querySelector('#modalMessage');
  const modalExtraContent = modal.querySelector('#modalExtraContent');
  let modalFooter = modal.querySelector('.modal-footer');
  modalTitle && (modalTitle.textContent = 'Confirmation');
  modalMessage && (modalMessage.textContent = message);
  if (modalExtraContent) modalExtraContent.innerHTML = '';
  if (!modalFooter) {
    modalFooter = document.createElement('div');
    modalFooter.className = 'modal-footer';
    modal.appendChild(modalFooter);
  }
  modalFooter.innerHTML = `
    <button id="confirmBtn" class="modal-button success">Yes</button>
    <button id="cancelBtn" class="modal-button" style="margin-left:10px">Cancel</button>
  `;
  modal.style.display = 'block';
  const confirmBtn = document.getElementById('confirmBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  confirmBtn?.addEventListener('click', () => {
    modal.style.display = 'none';
    onConfirm && onConfirm();
    modalFooter.innerHTML = '';
  });
  cancelBtn?.addEventListener('click', () => {
    modal.style.display = 'none';
    onCancel && onCancel();
    modalFooter.innerHTML = '';
  });
  const outsideHandler = (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
      onCancel && onCancel();
      modal.removeEventListener('click', outsideHandler);
      modalFooter.innerHTML = '';
    }
  };
  modal.removeEventListener('click', outsideHandler);
  modal.addEventListener('click', outsideHandler);
};

onAuthStateChanged(auth, (user) => {
  authInitialized = true;
});

const waitForAuth = () => {
  return new Promise((resolve) => {
    if (authInitialized) {
      resolve();
    } else {
      const unsubscribe = onAuthStateChanged(auth, () => {
        unsubscribe();
        resolve();
      });
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  const signupBtn = document.getElementById("signup");
  if (signupBtn) {
    signupBtn.addEventListener("click", async () => {
      await waitForAuth();
      let email = document.getElementById("email")?.value.trim();
      let password = document.getElementById("password")?.value.trim();
      let fullname = document.getElementById("fullname")?.value.trim();
      let warningMsg = document.getElementById("warningMsg");
      let matricNumber = "MAT" + Math.floor(Math.random() * 10000);
      if (!email || !password || !fullname) {
        if (warningMsg) warningMsg.style.display = "block";
        return;
      } else {
        if (warningMsg) warningMsg.style.display = "none";
      }
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        let user = userCredential.user;
        await updateProfile(user, { displayName: fullname });
        localStorage.setItem("matricNumber", matricNumber);
        localStorage.setItem("userEmail", email);
        const profileCard = `
          <div class="profile-card">
            <div class="profile-avatar">${fullname.charAt(0).toUpperCase()}</div>
            <div class="profile-info">
              <h2>Welcome, ${fullname.toUpperCase()}</h2>
              <p>Your account has been created successfully!</p>
              <p>Your Matric Number is: <strong style="color:yellow">${matricNumber}</strong></p>
            </div>
          </div>
        `;
        showSuccessModal(
          'Account Created Successfully!',
          'Your account has been set up. Please save your matric number.',
          profileCard,
          'PROCEED TO LOGIN',
          () => { window.location.href = "login.html"; }
        );
      } catch (error) {
        console.error(error);
        if (error.code === 'auth/email-already-in-use') {
          showErrorModal("The email address is already in use by another account.");
        } else if (error.code === 'auth/invalid-email') {
          showErrorModal("The email address is not valid.");
        } else if (error.code === 'auth/weak-password') {
          showErrorModal("The password is too weak. It should be at least 6 characters.");
        } else {
          showErrorModal("An error occurred while creating your account. Please try again.");
        }
      }
    });
  }
  document.getElementById("signupGoogle")?.addEventListener("click", async () => {
    await waitForAuth();
    const provider = new GoogleAuthProvider();
    try {
      let result = await signInWithPopup(auth, provider);
      const fullname = document.getElementById("fullname")?.value.trim();
      if (fullname) {
        await updateProfile(result.user, { displayName: fullname });
        localStorage.setItem("userEmail", result.user.email);
      }
      let matricNumber = "MAT" + Math.floor(Math.random() * 10000);
      localStorage.setItem("matricNumber", matricNumber);
      window.location.href = "dashboard.html";
    } catch (error) {
      console.log(error);
      showErrorModal("Failed to sign in with Google. Please try again.");
    }
  });
  const loginBtn = document.getElementById("loginBtn");
  if (loginBtn) {
    loginBtn.addEventListener("click", async () => {
      await waitForAuth();
      let password = document.getElementById("passwordInput")?.value.trim();
      let email = document.getElementById("emailInput")?.value.trim();
      let warningMsg = document.getElementById("warningMsg");
      if (warningMsg) warningMsg.style.display = "none";
      if (!email || !password) {
        if (warningMsg) warningMsg.style.display = "block";
        return;
      }
      try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = "dashboard.html";
      } catch (error) {
        console.error(error);
        let errorMessage = "Failed to login. Please check your credentials and try again.";
        if (error.code=== 'auth/user-not-found') {
          errorMessage = "No user found with this email.";
        }
        else if (error.code === 'auth/wrong-password') {
          errorMessage = "Incorrect password.";
        }
        showErrorModal(errorMessage);
      }
    });
  }
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await signOut(auth);
        window.location.href = "login.html";
      } catch (error) {
        console.log(error);
        showErrorModal("Failed to logout. Please try again.");
      }
    });
  }
  if (window.location.pathname.endsWith("dashboard.html")) {
    onAuthStateChanged(auth, (user) => {
      if (!user) {
        window.location.href = "login.html";
      } else {
        const nameDisplay = document.getElementById("nameDisplay");
        let matricNumber = localStorage.getItem("matricNumber");
        if (nameDisplay) {
          nameDisplay.innerHTML = `
            <div class="profile-card">
              <div class="profile-avatar">
                ${user.displayName ? user.displayName.charAt(0).toUpperCase() : "U"}
              </div>
              <div class="profile-info">
                <h2>${user.displayName?.toUpperCase() || user.email.toUpperCase()}</h2>
                <p>Matric Number: <strong>${matricNumber}</strong></p>
              </div>
            </div>
          `;
        }
      }
    });
  }
  document.getElementById("startTest")?.addEventListener("click", () => {
    
    localStorage.removeItem("quizUserAnswers");
    localStorage.removeItem("currentQuestionIndex");
    localStorage.removeItem("quizScore");
    localStorage.removeItem("quizCorrections");
    localStorage.removeItem("totalQuestions");
    
    const quiz = new Quiz();
    window.location.href = "quiz.html";
  });
  if (window.location.pathname.endsWith('quiz.html')) {
    const quiz = new Quiz();
    const questionContainer = document.getElementById('question');
    const optionsContainer = document.getElementById('options');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');
    const submitBtn = document.getElementById('submit');
    let timeLeft = 600;
    const timerDiv = document.getElementById('timer');
    function displayQuestion() {
      const currentQ = quiz.getCurrentQuestion();
      const userAnswer = quiz.userAnswers[quiz.currentQuestion];
      if (!currentQ) return;
      questionContainer.innerHTML = `
        <h3 class="questionview" style="font-weight: bolder;">Question ${quiz.currentQuestion + 1} of ${quiz.questions.length}</h3>
        <p class="questionname">${currentQ.question}</p>
      `;
      optionsContainer.innerHTML = currentQ.options.map(option => `
        <div class="option" >
          <input type="radio" id="${option}" name="answer" value="${option}" ${userAnswer === option ? 'checked' : ''}>
          <label for="${option}">${option}</label>
        </div>
      `).join('');
      document.getElementsByName('answer').forEach(radio => {
        radio.addEventListener('change', (e) => quiz.setAnswer(e.target.value));
      });
      prevBtn.disabled = quiz.currentQuestion === 0;
      nextBtn.disabled = quiz.currentQuestion === quiz.questions.length - 1;
    }
    const countdown = setInterval(() => {
      if (timeLeft <= 0) {
        clearInterval(countdown);
        showModal(
          'Time\'s Up!',
          'The quiz time has expired. Your answers will be submitted automatically.',
          'info',
          '',
          'View Results',
          () => {
            calculateAndStoreResults();
            window.location.href = 'results.html';
          }
        );
      } else {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDiv.innerHTML = `Time remaining: ${minutes}:${seconds.toString().padStart(2, '0')}`;
      }
    }, 1000);
    prevBtn.addEventListener('click', () => { if (quiz.prev()) displayQuestion(); });
    nextBtn.addEventListener('click', () => { if (quiz.next()) displayQuestion(); });
    submitBtn.addEventListener('click', () => {
      showConfirmModal(
        "Are you sure you want to submit your quiz?", 
        () => {
          clearInterval(countdown);
          calculateAndStoreResults();
          window.location.href = 'results.html';
        },
        () => {}
      );
    });
    function calculateAndStoreResults() {
      let score = 0;
      let corrections = [];
      quiz.questions.forEach((q, i) => {
        const userAnswer = quiz.userAnswers[i];
        const isCorrect = userAnswer === q.answer;
        if (isCorrect) score++;
        corrections.push({
          question: q.question,
          userAnswer: userAnswer || "No answer",
          correctAnswer: q.answer,
          isCorrect
        });
      });
      localStorage.setItem("quizScore", score);
      localStorage.setItem("totalQuestions", quiz.questions.length);
      localStorage.setItem("quizCorrections", JSON.stringify(corrections));
    }
    let gotoQuestion = document.getElementById("gotoQuestion");
    if (gotoQuestion) {
      let btns = "";
      for (let i = 0; i < 20; i++) {
        btns += `<button class="gotoBtn" data-index="${i}">${i + 1}</button>`;
      }
      gotoQuestion.innerHTML = btns;
      gotoQuestion.addEventListener("click", function (e) {
        if (e.target.classList.contains("gotoBtn")) {
          const index = parseInt(e.target.getAttribute("data-index"), 10);
          quiz.currentQuestion = index; 
          displayQuestion();
        }
      });
    }
    displayQuestion();
  }
  if (window.location.pathname.endsWith('results.html')) {
    const score = localStorage.getItem('quizScore');
    const totalQuestions = localStorage.getItem('totalQuestions');
    const corrections = JSON.parse(localStorage.getItem('quizCorrections')) || [];
    const scoreDiv = document.getElementById('score');
    const correctionsDiv = document.getElementById('corrections');
    if (scoreDiv && totalQuestions) {
      scoreDiv.innerHTML = `Your Score: ${score}/${totalQuestions} (${Math.round(score / totalQuestions * 100)}%)`;
    }
    if (correctionsDiv) {
      correctionsDiv.innerHTML = `
        <div class="corrections">
          ${corrections.map((item, index) => `
            <div class="question-review ${item.isCorrect ? 'correct' : 'incorrect'}">
              <h3>Question ${index + 1}:</h3>
              <p>${item.question}</p>
              <p>Your answer: ${item.userAnswer}</p>
              <p>Correct answer: ${item.correctAnswer}
              | Status: ${item.isCorrect ? '<span style="color:lime;">Correct</span>' : '<span style="color:red;">Incorrect</span>' 
              }${item.userAnswer === "No answer" ? ' | <span style="color:orange;">No answer provided</span>' : ''}
              </p>
            </div>
          `).join('')}
        </div>
      `;
     
      localStorage.removeItem('questions');
      localStorage.removeItem('quizCorrections');
      localStorage.removeItem('quizScore');
      localStorage.removeItem('totalQuestions');
    }
  }
});

let deleteAccountBtn = document.getElementById("deleteAccount");

if (deleteAccountBtn) {
  deleteAccountBtn.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;

    showConfirmModal(
      "Are you sure you want to permanently delete your account? This action cannot be undone.",
      async () => {
        try {

          showSuccessModal(
            "Account Deleted",
            "Your account has been deleted successfully.",
          );
            localStorage.removeItem("matricNumber");
          localStorage.removeItem("userEmail");
          localStorage.removeItem("quizScore");

          await deleteUser(user);
            window.location.href = "index.html";
        } catch (error) {
          if (error.code === 'auth/requires-recent-login') {
            showErrorModal("Please re-authenticate and try again.");
            return;
          }
            showErrorModal("Error", error.message);
          
        }
      }
    );
  });
}

let reAuthBtn= document.getElementById("reAuthBtn");
reAuthBtn?.addEventListener("click", async()=>{
  await waitForAuth();
  let email= document.getElementById("emailInput")?.value.trim();
  let warningMsg= document.getElementById("warningMsg");
  if (!email) {
    warningMsg.textContent = "Please enter your email.";
    warningMsg.style.display = "block";
    return;
  }
  warningMsg.style.display = "none";
  try {
    await sendPasswordResetEmail(auth, email);
    showSuccessModal("Password reset email sent.");
    window.location.href = "login.html";
  } catch (error) {
    showErrorModal("Failed to send password reset email.");
  }
});

document.getElementById("retakeQuiz")?.addEventListener("click",()=>{
  window.location.href = "quiz.html";
  localStorage.removeItem("quizScore");
  localStorage.removeItem("totalQuestions");
  localStorage.removeItem("quizCorrections");
}) 
document.getElementById("backToDashboard")?.addEventListener("click",()=>{
  window.location.href = "dashboard.html";
  localStorage.removeItem("quizScore");
  localStorage.removeItem("totalQuestions");
  localStorage.removeItem("quizCorrections");
})