export class Quiz {
  constructor() {
    this.questions = [
      {
        question: "What does CSS stand for?",
        options: ["Computer Style Sheets", "Creative Style System", "Cascading Style Sheets", "Color Style Sheets"],
        answer: "Cascading Style Sheets"
      },
      {
        question: "Which CSS property is used to change the text color?",
        options: ["text-color", "color", "font-color", "text-style"],
        answer: "color"
      },
      {
        question: "How do you select an element with id 'demo' in CSS?",
        options: [".demo", "#demo", "*demo", "@demo"],
        answer: "#demo"
      },
      {
        question: "Which property is used to change the background color?",
        options: ["bgcolor", "background-color", "color-background", "bg-color"],
        answer: "background-color"
      },
      {
        question: "What is the default value of the position property?",
        options: ["relative", "fixed", "absolute", "static"],
        answer: "static"
      },
      {
        question: "Which CSS property controls the text size?",
        options: ["text-size", "font-size", "text-style", "font-style"],
        answer: "font-size"
      },
      {
        question: "How do you make a list without bullets?",
        options: ["list-style: none", "list-type: none", "bullet-style: none", "list: none"],
        answer: "list-style: none"
      },
      {
        question: "Which property is used to control the spacing between elements?",
        options: ["margin", "spacing", "padding", "border"],
        answer: "margin"
      },
      {
        question: "What is the correct CSS syntax for making all the <p> elements bold?",
        options: ["p {text-size: bold}", "p {font-weight: bold}", "p {style: bold}", "p {weight: bold}"],
        answer: "p {font-weight: bold}"
      },
      {
        question: "How do you display hyperlinks without an underline?",
        options: ["a {underline: none}", "a {text-decoration: none}", "a {decoration: none}", "a {text-style: none}"],
        answer: "a {text-decoration: none}"
      },
      {
        question: "Which property is used to create rounded corners?",
        options: ["border-radius", "corner-radius", "border-corner", "rounded-corner"],
        answer: "border-radius"
      },
      {
        question: "How do you make text uppercase in CSS?",
        options: ["text-style: uppercase", "text-transform: uppercase", "transform: uppercase", "case: upper"],
        answer: "text-transform: uppercase"
      },
      {
        question: "Which property is used to set the opacity/transparency?",
        options: ["opacity", "transparency", "alpha", "visible"],
        answer: "opacity"
      },
      {
        question: "What is the correct way to apply CSS Grid layout?",
        options: ["display: grid-box", "display: grid", "grid: enable", "display: grid-layout"],
        answer: "display: grid"
      },
      {
        question: "Which property creates a flexbox container?",
        options: ["display: flexbox", "display: flex", "flex: 1", "display: flex-box"],
        answer: "display: flex"
      },
      {
        question: "How do you center an element horizontally in CSS?",
        options: ["margin: center", "margin: auto", "align: center", "text-align: center"],
        answer: "margin: auto"
      },
      {
        question: "Which property is used to specify the stack order of elements?",
        options: ["stack", "z-index", "layer", "position-index"],
        answer: "z-index"
      },
      {
        question: "What is the correct way to select all <p> elements inside a <div>?",
        options: ["div + p", "div p", "div.p", "div > p"],
        answer: "div p"
      },
      {
        question: "Which unit is not relative?",
        options: ["em", "rem", "px", "vh"],
        answer: "px"
      },
      {
        question: "What is the correct way to write a CSS comment?",
        options: ["// comment", "/* comment */", "<!-- comment -->", "// comment //"],
        answer: "/* comment */"
      }
    ];
    
    this.currentQuestion = 0;
    this.userAnswers = {};
    this.loadSavedState();
  }

  loadSavedState() {
    
    const savedAnswers = localStorage.getItem("quizUserAnswers");
    if (savedAnswers) {
      this.userAnswers = JSON.parse(savedAnswers);
    }
    
   
    const savedQuestion = localStorage.getItem("currentQuestionIndex");
    if (savedQuestion) {
      this.currentQuestion = parseInt(savedQuestion);
    }
  }

  saveState() {
    localStorage.setItem("quizUserAnswers", JSON.stringify(this.userAnswers));
    localStorage.setItem("currentQuestionIndex", this.currentQuestion);
  }

  setAnswer(answer) {
    if (answer === null || answer === undefined) {
      answer = "No answer";
    }
    this.userAnswers[this.currentQuestion] = answer;
    this.saveState();
  }

  getCurrentQuestion() {
    return this.questions[this.currentQuestion];
  }

  next() {
    if (this.currentQuestion < this.questions.length - 1) {
      this.currentQuestion++;
      return true;
    }
    return false;
  }

  prev() {
    if (this.currentQuestion > 0) {
      this.currentQuestion--;
      return true;
    }
    return false;
  }

  goToQuestion(index) {
    if (index >= 0 && index < this.questions.length) {
      this.currentQuestion = index;
      return true;
    }
    return false;
  }
}