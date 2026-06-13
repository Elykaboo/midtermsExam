import TodoList from "./TodoList";

export default function TodosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Todos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Fetched in the browser via{" "}
          <span className="font-mono bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded text-xs">CSR</span>
          {" "}— <code className="text-xs">useEffect + useState</code>
        </p>
      </div>
      <TodoList />
    </div>
  );
}
