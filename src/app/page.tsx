export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 relative overflow-hidden">
      {/* Decorative clouds */}
      <div className="absolute top-16 left-12 w-40 h-24 bg-white/40 rounded-full blur-3xl"></div>
      <div className="absolute bottom-32 right-16 w-52 h-32 bg-white/30 rounded-full blur-3xl"></div>

      <div className="text-center relative z-10">
        <h1 className="text-5xl font-bold mb-4 text-gray-800">독서 기록 서비스</h1>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl">
          네이버 도서 API를 활용한 개인 독서 기록 관리 서비스
        </p>

        <div className="space-y-4">
          <a
            href="/login"
            className="inline-block px-12 py-4 bg-white/85 hover:bg-white text-gray-800 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all border border-white/50 backdrop-blur-md"
          >
            로그인
          </a>
          <p className="text-gray-700 mt-6">
            계정이 없으신가요?{" "}
            <a href="/signup" className="text-blue-600 font-semibold hover:underline">
              회원가입
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
