
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="API Diário de Filmes")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

filmes = [
    {
        "id": 1,
        "titulo": "Enrolados",
        "genero": "Animação",
        "ano": 2010,
        "nota": 9,
        "data": "12/11/2026",
        "resenha": "Uma história linda, divertida e emocionante!",
        "imagem": ""
    },
    {
        "id": 2,
        "titulo": "Coraline",
        "genero": "Fantasia",
        "ano": 2009,
        "nota": 10,
        "data": "10/11/2026",
        "resenha": "Um filme incrível, com uma atmosfera única.",
        "imagem": ""
    }
]


@app.get("/")
def inicio():
    return {"mensagem": "API do Diário de Filmes funcionando!"}


@app.get("/filmes")
def listar_filmes():
    return {"filmes": filmes}


@app.get("/filmes/{id}")
def buscar_filme(id: int):
    for filme in filmes:
        if filme["id"] == id:
            return filme

    raise HTTPException(status_code=404, detail="Filme não encontrado")


@app.post("/filmes")
def cadastrar_filme(filme: dict):
    filme["id"] = max([f["id"] for f in filmes], default=0) + 1
    filmes.append(filme)

    return {
        "mensagem": "Filme cadastrado com sucesso!",
        "filme": filme
    }


@app.put("/filmes/{id}")
def atualizar_filme(id: int, novos_dados: dict):
    for filme in filmes:
        if filme["id"] == id:
            filme.update(novos_dados)
            return {
                "mensagem": "Filme atualizado com sucesso!",
                "filme": filme
            }

    raise HTTPException(status_code=404, detail="Filme não encontrado")


@app.delete("/filmes/{id}")
def excluir_filme(id: int):
    for filme in filmes:
        if filme["id"] == id:
            filmes.remove(filme)
            return {"mensagem": "Filme excluído com sucesso!"}

    raise HTTPException(status_code=404, detail="Filme não encontrado")
