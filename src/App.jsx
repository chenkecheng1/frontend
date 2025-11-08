import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GraphQLClient, gql } from 'graphql-request';

const GRAPHQL_ENDPOINT =
  import.meta.env.VITE_GRAPHQL_ENDPOINT ??
  'http://localhost:8787/graphql';

const systemMessage =
  '输入问题后，前端会通过 GraphQL Mutation 请求 Cloudflare Worker，再由 Worker 调用 OpenAI。';

const askAIMutation = gql`
  mutation AskAI($prompt: String!) {
    askAI(prompt: $prompt)
  }
`;

const createClient = () =>
  new GraphQLClient(GRAPHQL_ENDPOINT, {
    headers: { 'Content-Type': 'application/json' },
  });

export default function App() {
  const [messages, setMessages] = useState([
    { id: crypto.randomUUID(), role: 'system', content: systemMessage },
  ]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const client = useMemo(createClient, []);
  const chatWindowRef = useRef(null);

  const appendMessage = useCallback((role, content) => {
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role, content },
    ]);
  }, []);

  useEffect(() => {
    const node = chatWindowRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, pending]);

  const chatContent = useMemo(
    () =>
      messages.map((msg) => (
        <div key={msg.id} className={`message ${msg.role}`}>
          <span className="role">{msg.role}</span>
          <div className="bubble">{msg.content}</div>
        </div>
      )),
    [messages],
  );

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const prompt = input.trim();
      if (!prompt || pending) return;

      appendMessage('user', prompt);
      setInput('');
      setPending(true);

      try {
        const { askAI } = await client.request(askAIMutation, { prompt });
        appendMessage(
          'assistant',
          askAI?.trim() || '（OpenAI 没有返回文本）',
        );
      } catch (error) {
        appendMessage(
          'assistant',
          `请求失败：${error.message || '未知错误'}`,
        );
      } finally {
        setPending(false);
      }
    },
    [appendMessage, client, input, pending],
  );

  return (
    <div className="app">
      <header>
        <h1>GraphQL Chat</h1>
        <p>React + Cloudflare Workers + OpenAI</p>
      </header>
      <main>
        <section className="chat-window" aria-live="polite" ref={chatWindowRef}>
          {chatContent}
          {pending && (
            <div className="message assistant">
              <span className="role">assistant</span>
              <div className="bubble">思考中...</div>
            </div>
          )}
        </section>
        <form className="chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="prompt"
            autoComplete="off"
            placeholder="请输入消息，回车发送"
            value={input}
            disabled={pending}
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit" disabled={pending || !input.trim()}>
            {pending ? '等待' : '发送'}
          </button>
        </form>
      </main>
    </div>
  );
}
