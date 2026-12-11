import { useParams } from 'react-router-dom';
import { DueDate, BabyAge, GenderFun } from '@/components/HomeTools';

const ToolPage = () => {
  const { id } = useParams();
  const Tool = id === 'due-date' ? DueDate : id === 'gender' ? GenderFun : BabyAge;
  return (
    <div className="min-h-screen bg-[#f4f5f7]">
      <header className="bg-white border-b px-4 py-3"><a href="/" className="font-bold">← 더리얼픽</a></header>
      <main className="max-w-xl mx-auto px-4 py-6 space-y-4">
        <Tool />
        <a href="/" className="block text-center rounded-xl bg-white py-3 font-bold shadow-sm">다른 도구 보기</a>
      </main>
    </div>
  );
};
export default ToolPage;
