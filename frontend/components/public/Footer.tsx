
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-gradient-to-br from-[#6D28D9] to-[#8B5CF6]">
      {/* Dekorasi lingkaran */}
      <div className="pointer-events-none absolute -right-24 -top-40 h-96 w-96 rounded-full border-[60px] border-white/10" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          {/* Logo RuangKuliah */}
          <div className="flex items-center gap-1">
            <Image
              src="/ruangkuliah-mascot.png"
              alt="Maskot RuangKuliah"
              width={56}
              height={56}
              className="h-12 w-12 object-contain"
            />

            <p className="text-sm font-bold text-white">
              Ruang<span className="text-[#A3E635]">Kuliah</span>
            </p>
          </div>

          <p className="mt-1 text-sm text-violet-100">
            Sistem reservasi ruangan kampus yang lebih mudah.
          </p>
        </div>

        <p className="text-xs text-violet-100">
          © 2026 RuangKuliah
        </p>
      </div>
    </footer>
  );
}
