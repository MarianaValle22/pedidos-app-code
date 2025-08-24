import React, { useEffect, useState } from "react";

function App() {
    const [questions, setQuestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [newAnswer, setNewAnswer] = useState("");
    const [error, setError] = useState("");

    // Cargar todas las preguntas
    useEffect(() => {
        fetch("/questions")
            .then((res) => {
                if (!res.ok) throw new Error("HTTP " + res.status);
                return res.json();
            })
            .then((data) => setQuestions(data.content || []))
            .catch((e) => setError(e.message));
    }, []);

    // Cargar respuestas cuando selecciono una pregunta
    useEffect(() => {
        if (selected) {
            fetch(`/questions/${selected.id}/answers`)
                .then((res) => res.json())
                .then(setAnswers)
                .catch((e) => setError(e.message));
        }
    }, [selected]);

    // Crear nueva pregunta
    const handleAddQuestion = (e) => {
        e.preventDefault();
        fetch("/questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, description }),
        })
            .then((res) => res.json())
            .then((q) => {
                setQuestions([...questions, q]);
                setTitle("");
                setDescription("");
            });
    };

    // Agregar respuesta a la pregunta seleccionada
    const handleAddAnswer = (e) => {
        e.preventDefault();
        if (!selected) return;
        fetch(`/questions/${selected.id}/answers`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: newAnswer }),
        })
            .then((res) => res.json())
            .then((a) => {
                setAnswers([...answers, a]);
                setNewAnswer("");
            });
    };

    return (
        <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
            <h1>Preguntas y Respuestas</h1>
            {error && <p style={{ color: "red" }}>Error: {error}</p>}

            {/* Formulario para nueva pregunta */}
            <form onSubmit={handleAddQuestion} style={{ marginBottom: "20px" }}>
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Título"
                    required
                />
                <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descripción"
                    required
                />
                <button type="submit">Agregar Pregunta</button>
            </form>

            {/* Lista de preguntas */}
            <h2>Lista de preguntas</h2>
            <ul>
                {questions.map((q) => (
                    <li key={q.id}>
                        <button onClick={() => setSelected(q)}>{q.title}</button>
                    </li>
                ))}
            </ul>

            {/* Detalle de pregunta seleccionada */}
            {selected && (
                <div style={{ marginTop: "20px" }}>
                    <h2>{selected.title}</h2>
                    <p>{selected.description}</p>

                    <h3>Respuestas</h3>
                    <ul>
                        {answers.map((a) => (
                            <li key={a.id}>{a.text}</li>
                        ))}
                    </ul>

                    {/* Formulario para nueva respuesta */}
                    <form onSubmit={handleAddAnswer}>
                        <input
                            value={newAnswer}
                            onChange={(e) => setNewAnswer(e.target.value)}
                            placeholder="Escribe una respuesta"
                            required
                        />
                        <button type="submit">Agregar Respuesta</button>
                    </form>
                </div>
            )}
        </div>
    );
}

export default App;
