type City = { id: string; name: string };

export function PropertyFilters({
  cities,
  searchParams,
}: {
  cities: City[];
  searchParams: Record<string, string | undefined>;
}) {
  return (
    <form
      method="get"
      className="bg-paper border border-line rounded-2xl p-3.5 sm:p-4.5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 sm:gap-3.5 items-end mb-7 sm:mb-8"
    >
      <div>
        <label className="block text-xs text-ink-soft mb-1.5 font-medium">Şəhər</label>
        <select
          name="city"
          defaultValue={searchParams.city ?? ""}
          className="h-11 w-full rounded-lg border border-line bg-white rounded-lg px-3 py-2.5 text-sm"
        >
          <option value="">Bütün şəhərlər</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs text-ink-soft mb-1.5 font-medium">Min qiymət (₼)</label>
        <input
          type="number"
          name="min_price"
          defaultValue={searchParams.min_price ?? ""}
          placeholder="0"
          className="h-11 w-full rounded-lg border border-line bg-white rounded-lg px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs text-ink-soft mb-1.5 font-medium">Max qiymət (₼)</label>
        <input
          type="number"
          name="max_price"
          defaultValue={searchParams.max_price ?? ""}
          placeholder="2000"
          className="h-11 w-full rounded-lg border border-line bg-white rounded-lg px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs text-ink-soft mb-1.5 font-medium">Otaq sayı</label>
        <select
          name="rooms"
          defaultValue={searchParams.rooms ?? ""}
          className="h-11 w-full rounded-lg border border-line bg-white rounded-lg px-3 py-2.5 text-sm"
        >
          <option value="">Fərq etməz</option>
          <option value="1">1 otaq</option>
          <option value="2">2 otaq</option>
          <option value="3">3 otaq</option>
          <option value="4">4+ otaq</option>
        </select>
      </div>

      <div>
        <label className="block text-xs text-ink-soft mb-1.5 font-medium">Ev tipi</label>
        <select
          name="type"
          defaultValue={searchParams.type ?? ""}
          className="h-11 w-full rounded-lg border border-line bg-white rounded-lg px-3 py-2.5 text-sm"
        >
          <option value="">Hamısı</option>
          <option value="menzil">Mənzil</option>
          <option value="heyet_evi">Həyət evi</option>
          <option value="ofis">Ofis</option>
        </select>
      </div>

      <div className="col-span-1 sm:col-span-2 md:col-span-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1">
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="renovated"
            value="1"
            defaultChecked={searchParams.renovated === "1"}
          />
          Təmirli
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="furnished"
            value="1"
            defaultChecked={searchParams.furnished === "1"}
          />
          Əşyalı
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="elevator"
            value="1"
            defaultChecked={searchParams.elevator === "1"}
          />
          Lift
        </label>

        <div className="ml-auto flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3.5">
          <button
            type="submit"
            className="w-full bg-brick hover:bg-brick-deep text-white rounded-lg px-5 py-2.5 text-sm font-medium sm:w-auto"
          >
            Axtar
          </button>
          <a
            href="/elanlar"
            className="text-sm text-ink-soft border-b border-line self-center sm:self-auto"
          >
            Sıfırla
          </a>
        </div>
      </div>
    </form>
  );
}
