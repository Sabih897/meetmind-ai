import { useEffect, useRef, useState } from 'react';
import { getChatHistory, askQuestion } from '../../services/chatService';
import { useToast } from '../../hooks/useToast';
import Button from '../common/Button';

const ChatPanel = ({ meetingId }) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await getChatHistory(meetingId);
        setMessages(data.data.messages);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load chat history');
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim() || isAsking) return;

    const userMessage = { role: 'user', content: question };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion('');
    setIsAsking(true);

    try {
      const { data } = await askQuestion(meetingId, userMessage.content);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.data.answer }]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to get an answer');
      setMessages((prev) => prev.slice(0, -1)); // roll back the optimistic user message
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="flex h-[32rem] flex-col rounded-lg border border-gray-100 dark:border-gray-700">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {loadingHistory ? (
          <p className="text-sm text-gray-400">Loading chat history...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Ask a question about this meeting - answers are grounded only in its transcript.
          </p>
        ) : (
          messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))
        )}
        {isAsking && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-400 dark:bg-gray-700">
              Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleAsk} className="flex gap-2 border-t border-gray-100 p-3 dark:border-gray-700">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about this meeting..."
          className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />
        <Button type="submit" disabled={isAsking || !question.trim()}>
          Ask
        </Button>
      </form>
    </div>
  );
};

export default ChatPanel;
