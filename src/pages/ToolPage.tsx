import { useParams } from 'react-router-dom';
import { DueDate, BabyAge, GenderFun } from '@/components/HomeTools';

const ToolPage = () => {
  const { id } = useParams();
  const Tool = id === 'due-date' ? DueDate : id === 'gender' ? GenderFun : BabyAge;
  return (
    <div className="min-h-screen bg-[#F3EFE7]">
      <header className="bg-white border-b px-4 py-3"><a href="/" className="font-bold">← 더리얼픽</a></header>
      <main className="max-w-xl mx-auto px-4 py-6 space-y-4">
        <Tool />
        <a href="/" className="block text-center rounded-md border border-[#1E1E1E] bg-[#FAF8F3] py-3 font-bold">다른 도구 보기</a>
      </main>
    </div>
  );
};
export default ToolPage;
