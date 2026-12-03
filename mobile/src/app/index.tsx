
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Filme = {
  id: number;
  titulo: string;
  genero: string;
  ano: number;
  nota: number;
  resenha: string;
  data: string;
  imagem: string;
};

export default function HomeScreen() {
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [filmeEditandoId, setFilmeEditandoId] = useState<number | null>(null);

  const [titulo, setTitulo] = useState('');
  const [genero, setGenero] = useState('');
  const [ano, setAno] = useState('');
  const [nota, setNota] = useState('');
  const [resenha, setResenha] = useState('');
  const [data, setData] = useState('');
  const [imagem, setImagem] = useState('');

  // Buscar filmes da API
  useEffect(() => {
    async function carregarFilmes() {
      try {
        const resposta = await fetch('http://127.0.0.1:8001/filmes');

        if (!resposta.ok) {
          throw new Error('Erro ao buscar filmes');
        }

        const dados = await resposta.json();
        setFilmes(dados.filmes);
      } catch (erro) {
        alert('Não foi possível carregar os filmes da API.');
      }
    }

    carregarFilmes();
  }, []);

  // Mostrar estrelas
  function mostrarEstrelas(valor: number) {
    const quantidade = Math.round(valor / 2);
    return '★'.repeat(quantidade) + '☆'.repeat(5 - quantidade);
  }

  // Limpar formulário
  function limparFormulario() {
    setTitulo('');
    setGenero('');
    setAno('');
    setNota('');
    setResenha('');
    setData('');
    setImagem('');
  }

  // Editar filme
  function editarFilme(filme: Filme) {
    setFilmeEditandoId(filme.id);
    setTitulo(filme.titulo);
    setGenero(filme.genero);
    setAno(String(filme.ano));
    setNota(String(filme.nota));
    setResenha(filme.resenha);
    setData(filme.data);
    setImagem(filme.imagem || '');
    setMostrarFormulario(true);
  }

  // Salvar filme
  async function salvarFilme() {
    if (
      !titulo.trim() ||
      !genero.trim() ||
      !ano.trim() ||
      !nota.trim() ||
      !resenha.trim() ||
      !data.trim()
    ) {
      alert('Preencha todos os campos obrigatórios!');
      return;
    }

    const filme = {
      titulo: titulo.trim(),
      genero: genero.trim(),
      ano: Number(ano),
      nota: Number(nota.replace(',', '.')),
      resenha: resenha.trim(),
      data: data.trim(),
      imagem: imagem.trim(),
    };

    if (!Number.isInteger(filme.ano) || filme.ano < 1888 || filme.ano > 2100) {
      alert('Digite um ano válido!');
      return;
    }

    if (isNaN(filme.nota) || filme.nota < 0 || filme.nota > 10) {
      alert('A nota deve ser um número entre 0 e 10!');
      return;
    }

    try {
      const editando = filmeEditandoId !== null;

      const resposta = await fetch(
        editando
          ? `http://127.0.0.1:8001/filmes/${filmeEditandoId}`
          : 'http://127.0.0.1:8001/filmes',
        {
          method: editando ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(filme),
        }
      );

      if (!resposta.ok) {
        throw new Error('Erro ao salvar filme');
      }

      const dados = await resposta.json();

      if (editando) {
        setFilmes((anteriores) =>
          anteriores.map((item) =>
            item.id === filmeEditandoId ? dados.filme : item
          )
        );
        alert('Filme atualizado com sucesso!');
      } else {
        setFilmes((anteriores) => [...anteriores, dados.filme]);
        alert('Filme cadastrado com sucesso!');
      }

      limparFormulario();
      setFilmeEditandoId(null);
      setMostrarFormulario(false);
    } catch (erro) {
      alert('Não foi possível salvar o filme na API.');
    }
  }

  // Excluir filme
  async function excluirFilme(id: number) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir este filme?'
    );

    if (!confirmar) return;

    try {
      const resposta = await fetch(`http://127.0.0.1:8001/filmes/${id}`, {
        method: 'DELETE',
      });

      if (!resposta.ok) throw new Error('Erro ao excluir filme');

      setFilmes((anteriores) =>
        anteriores.filter((filme) => filme.id !== id)
      );
      alert('Filme excluído com sucesso!');
    } catch (erro) {
      alert('Não foi possível excluir o filme da API.');
    }
  }

  function cancelarFormulario() {
    limparFormulario();
    setFilmeEditandoId(null);
    setMostrarFormulario(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* CABEÇALHO */}
        <View style={styles.cabecalho}>
          <Text style={styles.iconeCabecalho}>✦ 🎬 ✦</Text>
          <Text style={styles.logo}>DIÁRIO DE FILMES</Text>
          <Text style={styles.subtitulo}>Suas histórias, suas avaliações.</Text>
          <View style={styles.linhaDecorativa} />
        </View>

        {/* BANNER DE CARTAZES */}
        <View style={styles.secaoBanner}>
          <Text style={styles.tituloBanner}>✨ Destaques do seu diário</Text>
          <Text style={styles.textoBanner}>
            Uma coleção de histórias que você já viveu.
          </Text>

          {filmes.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listaCartazes}
            >
              {filmes.map((filme) => (
                <View key={filme.id} style={styles.cartaz}>
                  {filme.imagem ? (
                    <Image
                      source={{ uri: filme.imagem }}
                      style={styles.imagemCartaz}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.cartazSemImagem}>
                      <Text style={styles.cartazIcone}>🎬</Text>
                    </View>
                  )}

                  <Text style={styles.cartazTitulo}>{filme.titulo}</Text>
                  <Text style={styles.cartazInfo}>
                    {filme.genero} • {filme.ano}
                  </Text>
                  <Text style={styles.cartazEstrelas}>
                    {mostrarEstrelas(filme.nota)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.bannerVazio}>
              <Text style={styles.bannerVazioIcone}>🍿</Text>
              <Text style={styles.bannerVazioTexto}>
                Seus cartazes aparecerão aqui!
              </Text>
              <Text style={styles.bannerVazioLegenda}>
                Adicione seu primeiro filme ao diário.
              </Text>
            </View>
          )}
        </View>

        {/* RESUMO */}
        <View style={styles.resumo}>
          <Text style={styles.numero}>{filmes.length}</Text>
          <Text style={styles.resumoTexto}>FILMES ASSISTIDOS</Text>
        </View>

        {/* BOTÃO ADICIONAR */}
        {!mostrarFormulario && (
          <TouchableOpacity
            style={styles.botaoAdicionar}
            onPress={() => {
              limparFormulario();
              setFilmeEditandoId(null);
              setMostrarFormulario(true);
            }}
          >
            <Text style={styles.textoBotaoAdicionar}>＋ Adicionar filme</Text>
          </TouchableOpacity>
        )}

        {/* FORMULÁRIO */}
        {mostrarFormulario && (
          <View style={styles.formulario}>
            <Text style={styles.tituloFormulario}>
              {filmeEditandoId !== null ? '✏️ Editar resenha' : '🍿 Nova resenha'}
            </Text>

            <Text style={styles.rotulo}>Título do filme</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o título"
              placeholderTextColor="#A997B8"
              value={titulo}
              onChangeText={setTitulo}
            />

            <Text style={styles.rotulo}>Gênero</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Fantasia, Romance..."
              placeholderTextColor="#A997B8"
              value={genero}
              onChangeText={setGenero}
            />

            <Text style={styles.rotulo}>Ano de lançamento</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 2020"
              placeholderTextColor="#A997B8"
              value={ano}
              onChangeText={setAno}
              keyboardType="numeric"
            />

            <Text style={styles.rotulo}>Sua nota (0 a 10)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 9.5"
              placeholderTextColor="#A997B8"
              value={nota}
              onChangeText={setNota}
              keyboardType="decimal-pad"
            />

            <Text style={styles.rotulo}>Data em que assistiu</Text>
            <TextInput
              style={styles.input}
              placeholder="DD/MM/AAAA"
              placeholderTextColor="#A997B8"
              value={data}
              onChangeText={setData}
            />

            <Text style={styles.rotulo}>Link da imagem do cartaz (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Cole aqui o link da imagem"
              placeholderTextColor="#A997B8"
              value={imagem}
              onChangeText={setImagem}
              autoCapitalize="none"
              keyboardType="url"
            />

            <Text style={styles.rotulo}>Sua resenha</Text>
            <TextInput
              style={[styles.input, styles.inputResenha]}
              placeholder="O que você achou do filme?"
              placeholderTextColor="#A997B8"
              value={resenha}
              onChangeText={setResenha}
              multiline
            />

            <TouchableOpacity style={styles.botaoSalvar} onPress={salvarFilme}>
              <Text style={styles.textoBotao}>
                {filmeEditandoId !== null ? 'Salvar alterações' : 'Salvar resenha'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoCancelar}
              onPress={cancelarFormulario}
            >
              <Text style={styles.textoBotao}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* LISTA DE FILMES */}
        <View style={styles.tituloLista}>
          <Text style={styles.tituloSecao}>Minhas resenhas</Text>
          <Text style={styles.contador}>{filmes.length} filmes</Text>
        </View>

        {filmes.length === 0 ? (
          <View style={styles.listaVazia}>
            <Text style={styles.listaVaziaIcone}>💜</Text>
            <Text style={styles.listaVaziaTexto}>Seu diário ainda está vazio.</Text>
            <Text style={styles.listaVaziaLegenda}>
              Que tal registrar o último filme que assistiu?
            </Text>
          </View>
        ) : (
          filmes.map((filme) => (
            <View key={filme.id} style={styles.card}>
              <View style={styles.conteudoCard}>
                <View style={styles.informacoesCard}>
                  {filme.imagem ? (
                    <Image
                      source={{ uri: filme.imagem }}
                      style={styles.imagemCard}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.imagemCardVazia}>
                      <Text style={{ fontSize: 35 }}>🎬</Text>
                    </View>
                  )}

                  <Text style={styles.nomeFilme}>{filme.titulo}</Text>
                  <Text style={styles.nota}>{filme.nota}/10</Text>
                  <Text style={styles.estrelas}>
                    {mostrarEstrelas(filme.nota)}
                  </Text>
                  <Text style={styles.info}>
                    {filme.genero} • {filme.ano}
                  </Text>
                  <Text style={styles.data}>♡ Assistido em: {filme.data}</Text>
                  <View style={styles.divisorCard} />
                  <Text style={styles.rotuloResenha}>MINHA OPINIÃO</Text>
                  <Text style={styles.resenha}>{filme.resenha}</Text>
                </View>

                <View style={styles.botoesCard}>
                  <TouchableOpacity
                    style={styles.botaoEditar}
                    onPress={() => editarFilme(filme)}
                  >
                    <Text style={styles.iconeBotao}>✏️</Text>
                    <Text style={styles.textoBotaoPequeno}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.botaoExcluir}
                    onPress={() => excluirFilme(filme.id)}
                  >
                    <Text style={styles.iconeBotao}>🗑️</Text>
                    <Text style={styles.textoBotaoPequeno}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}

        {/* RODAPÉ */}
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Feito com 💜 e amor por cinema</Text>
          <Text style={styles.rodapeDetalhe}>DIÁRIO DE FILMES • 2026</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#170D22',
  },
  cabecalho: {
    backgroundColor: '#241333',
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 35,
    alignItems: 'center',
  },
  iconeCabecalho: {
    color: '#E8C7FF',
    fontSize: 25,
    marginBottom: 12,
  },
  logo: {
    color: '#F4D9FF',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 2,
  },
  subtitulo: {
    color: '#D5B5E9',
    fontSize: 15,
    marginTop: 10,
    textAlign: 'center',
  },
  linhaDecorativa: {
    width: 110,
    height: 3,
    backgroundColor: '#DCA9F4',
    borderRadius: 5,
    marginTop: 20,
  },
  secaoBanner: {
    marginTop: 25,
    marginBottom: 10,
  },
  tituloBanner: {
    color: '#F1D9FF',
    fontSize: 21,
    fontWeight: 'bold',
    marginHorizontal: 20,
  },
  textoBanner: {
    color: '#BDA6CC',
    fontSize: 13,
    marginHorizontal: 20,
    marginTop: 6,
    marginBottom: 15,
  },
  listaCartazes: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 13,
  },
  cartaz: {
    width: 180,
    minHeight: 280,
    borderRadius: 15,
    padding: 12,
    backgroundColor: '#4B2869',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4B9F4',
  },
  imagemCartaz: {
    width: '100%',
    height: 175,
    borderRadius: 10,
    marginBottom: 10,
  },
  cartazSemImagem: {
    width: '100%',
    height: 175,
    borderRadius: 10,
    backgroundColor: '#67428A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cartazIcone: {
    fontSize: 55,
  },
  cartazTitulo: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cartazInfo: {
    color: '#F0D9FF',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
  },
  cartazEstrelas: {
    color: '#FFD76A',
    fontSize: 17,
    letterSpacing: 2,
    marginTop: 8,
  },
  bannerVazio: {
    backgroundColor: '#2A193A',
    marginHorizontal: 20,
    height: 160,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#65427D',
  },
  bannerVazioIcone: {
    fontSize: 35,
  },
  bannerVazioTexto: {
    color: '#F1D9FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  bannerVazioLegenda: {
    color: '#BDA6CC',
    fontSize: 12,
    marginTop: 5,
  },
  resumo: {
    backgroundColor: '#2B1A3A',
    marginHorizontal: 20,
    marginTop: 18,
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#684581',
  },
  numero: {
    color: '#E9C3FF',
    fontSize: 38,
    fontWeight: 'bold',
  },
  resumoTexto: {
    color: '#D8C0E8',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 3,
  },
  botaoAdicionar: {
    backgroundColor: '#B83D91',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  textoBotaoAdicionar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tituloLista: {
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tituloSecao: {
    color: '#F1D9FF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  contador: {
    color: '#D8B3EC',
    fontSize: 12,
  },
  card: {
    backgroundColor: '#2B1A3A',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#8455A1',
  },
  conteudoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  informacoesCard: {
    flex: 1,
    minWidth: 0,
  },
  imagemCard: {
    width: '100%',
    height: 190,
    borderRadius: 10,
    marginBottom: 12,
  },
  imagemCardVazia: {
    width: '100%',
    height: 110,
    backgroundColor: '#67428A',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  nomeFilme: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  nota: {
    color: '#F6D36F',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 5,
  },
  estrelas: {
    color: '#F6D36F',
    fontSize: 19,
    letterSpacing: 3,
    marginTop: 8,
  },
  info: {
    color: '#D4B5E5',
    marginTop: 10,
    fontSize: 13,
  },
  data: {
    color: '#BDA6CC',
    fontSize: 12,
    marginTop: 7,
  },
  divisorCard: {
    height: 1,
    backgroundColor: '#59406C',
    marginVertical: 15,
  },
  rotuloResenha: {
    color: '#DCA9F4',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  resenha: {
    color: '#F0E5F7',
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
  },
  botoesCard: {
    width: 85,
    gap: 12,
  },
  botaoEditar: {
    backgroundColor: '#704A91',
    paddingVertical: 13,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
  },
  botaoExcluir: {
    backgroundColor: '#A83270',
    paddingVertical: 13,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
  },
  iconeBotao: {
    fontSize: 18,
    marginBottom: 5,
  },
  textoBotaoPequeno: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  formulario: {
    backgroundColor: '#2B1A3A',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#8455A1',
  },
  tituloFormulario: {
    color: '#F1D9FF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  rotulo: {
    color: '#E4C8F3',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#402B50',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 9,
    marginBottom: 15,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#634578',
  },
  inputResenha: {
    height: 110,
    textAlignVertical: 'top',
  },
  botaoSalvar: {
    backgroundColor: '#B83D91',
    marginTop: 5,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  botaoCancelar: {
    backgroundColor: '#59416B',
    marginTop: 10,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  listaVazia: {
    backgroundColor: '#2B1A3A',
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
  },
  listaVaziaIcone: {
    fontSize: 35,
  },
  listaVaziaTexto: {
    color: '#F1D9FF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  listaVaziaLegenda: {
    color: '#BDA6CC',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
  rodape: {
    alignItems: 'center',
    paddingVertical: 30,
    marginTop: 10,
  },
  rodapeTexto: {
    color: '#D9B8EC',
    fontSize: 13,
  },
  rodapeDetalhe: {
    color: '#9878AD',
    fontSize: 10,
    marginTop: 8,
    letterSpacing: 2,
  },
});
