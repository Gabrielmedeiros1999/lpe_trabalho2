import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel, getPaginationRowModel,
   flexRender, createColumnHelper } from "@tanstack/react-table"
import { TiDeleteOutline } from "react-icons/ti"
import { FaStar, FaRegStar } from "react-icons/fa"
import type { ProdutoType } from "../utils/ProdutoType"
import { useAdminStore } from "./context/AdminContext"

const apiUrl = import.meta.env.VITE_API_URL

export default function AdminProdutos() {
  const [produtos, setProdutos] = useState<ProdutoType[]>([])
  const [filtro, setFiltro] = useState("") 
  const { admin } = useAdminStore()

  useEffect(() => {
    async function getProdutos() {
      const response = await fetch(`${apiUrl}/produtos`)
      const dados = await response.json()
      setProdutos(dados)
    }
    getProdutos()
  }, [])

  async function excluirProduto(produtoId: number) {
    if (!admin || admin.nivel === 1) {
      alert("Você não tem permissão para excluir produtos")
      return
    }

    if (confirm("Confirma a exclusão?")) {
      const response = await fetch(`${apiUrl}/produtos/${produtoId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${admin.token}`,
        },
      })

      if (response.status === 200) {
        setProdutos(prev => prev.filter(p => p.id !== produtoId))
        alert("Produto excluído com sucesso")
      } else {
        alert("Erro... Produto não foi excluído")
      }
    }
  }

  async function alterarDestaque(produto: ProdutoType) {
    const response = await fetch(`${apiUrl}/produtos/destacar/${produto.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${admin.token}`,
      },
    })

    if (response.status === 200) {
      setProdutos(prev =>
        prev.map(p =>
          p.id === produto.id ? { ...p, destaque: !p.destaque } : p
        )
      )
    }
  }

  const columnHelper = createColumnHelper<ProdutoType>()
  const columns = useMemo(
    () => [
      columnHelper.accessor("foto", {
        header: "Foto",
        cell: info => (
          <img
            src={info.getValue()}
            alt={`Foto de ${info.row.original.nome}`}
            className="w-24 rounded"
          />
        ),
      }),
      columnHelper.accessor("nome", {
        header: () => <span>Nome do Produto ⬍</span>,
        cell: info => (
          <span
            className={`${
              info.row.original.destaque ? "font-extrabold" : ""
            }`}
          >
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("plataforma.nome", {
        header: () => <span>Plataforma ⬍</span>,
      }),
      columnHelper.accessor("ano", {
        header: () => <span>Ano ⬍</span>,
      }),
      columnHelper.accessor("preco", {
        header: () => <span>Preço (R$) ⬍</span>,
        cell: info =>
          Number(info.getValue()).toLocaleString("pt-br", {
            minimumFractionDigits: 2,
          }),
      }),
      columnHelper.display({
        id: "acoes",
        header: "Ações",
        cell: info => {
          const produto = info.row.original
          return (
            <div className="flex gap-2">
              <TiDeleteOutline
                className="text-3xl text-red-600 cursor-pointer"
                title="Excluir"
                onClick={() => excluirProduto(produto.id)}
              />
              {produto.destaque ? (
                <FaStar
                  className="text-3xl text-yellow-500 cursor-pointer"
                  title="Destacar"
                  onClick={() => alterarDestaque(produto)}
                />
              ) : (
                <FaRegStar
                  className="text-3xl text-yellow-500 cursor-pointer"
                  title="Destacar"
                  onClick={() => alterarDestaque(produto)}
                />
              )}
            </div>
          )
        },
      }),
    ],
    [produtos]
  )

  const table = useReactTable({
    data: produtos,
    columns,
    state: {
      globalFilter: filtro, 
    },
    onGlobalFilterChange: setFiltro,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
    pagination: {
      pageSize: 5, 
    },
  },
  })

  return (
    <div className="m-4 mt-24">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Cadastro de Produtos
        </h1>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            placeholder="Filtrar por nome..."
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400"
          />
          <Link
            to="/admin/produtos/novo"
            className="text-white bg-blue-700 hover:bg-blue-800 font-bold rounded-lg text-md px-5 py-2.5"
          >
            Novo Produto
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 cursor-pointer select-none">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className="px-6 py-3"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    {{
                      asc: " ▲",
                      desc: " ▼",
                    }[header.column.getIsSorted() as string] ?? null}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr
                key={row.id}
                className="bg-[#1e2a3a] border-b border-gray-700 hover:bg-[#243447] transition-colors"
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-6 py-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-600">
          Página {table.getState().pagination.pageIndex + 1} de{" "}
          {table.getPageCount()}
        </div>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Anterior
          </button>
          <button
            className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()} >
            Próxima
          </button>
        </div>
      </div>
    </div>
  )
}
