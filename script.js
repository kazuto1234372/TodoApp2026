class Todo {
  constructor(text) {
    this.id = crypto.randomUUID();
    this.text = text;
    this.done = false;
  }
}
class TodoStore{
    constructor(){
        this.todos = this.load()
    }
    load(){
        const raw = localStorage.getItem('docket-todos')
        if(!raw) return []
        const parsed = JSON.parse(raw)
        return parsed.map(t => Object.assign(new Todo(t.text), t))
    }
    add(text){
        const trimmed = text.trim();
        if(!trimmed) return;
        this.todos.push(new Todo(trimmed));
        this.save()
    }
    toggle(id){
        const todo = this.todos.find(t => t.id === id);
        if(!todo) return
        todo.done=!todo.done
        this.save()
    }
    remove(id){
        this.todos = this.todos.filter(t => t.id !== id)
        this.save()
    }
    clearCompleted() {
    this.todos = this.todos.filter(t => t.done)
    this.save()
    }
    counts(){
        const done = this.todos.filter(t=> t.done).length
        return {done, open: this.todos.length - done}
    }
    save(){
        localStorage.setItem("docket-todos", JSON.stringify(this.todos))
    }
}
class TodoApp {
    constructor(store){
        this.store = store
        this.form = document.getElementById("entry-form")
        this.input = document.getElementById("entry-input")
        this.list = document.getElementById("task-list")
        this.clearBtn= document.getElementById('clear-done')
        this.form.addEventListener('submit', e => this.handleSubmit(e));
        this.list.addEventListener('click', e => this.handleListClick(e));
        this.clearBtn.addEventListener("click", () => this.handleClear())
        
        this.render()
    }
    render() {
        this.list.innerHTML = ''
        this.store.todos.forEach(todo => {
            const li = document.createElement('li')
            li.className = 'task-item' + (todo.done ? " done" : '')
            li.dataset.id = todo.id

            li.innerHTML = `
            <span class="task-check"></span>
            <span class="task-text">${todo.text}</span>
            <button class="task-delete">✕</button>
            `
            this.list.appendChild(li)
        });
    }
    handleSubmit(e){
        e.preventDefault()
        this.store.add(this.input.value)
        this.input.value = ""
        this.render()
    }
    handleClear(){
        this.store.clearCompleted()
        this.render()
    }
    handleListClick(e) {
    const li = e.target.closest('.task-item');
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.classList.contains('task-check')) {
      this.store.toggle(id);
      this.render();
    }

    if (e.target.classList.contains('task-delete')) {
      this.store.remove(id);
      this.render();
    }
  }
}

const store = new TodoStore();
const app = new TodoApp(store);
