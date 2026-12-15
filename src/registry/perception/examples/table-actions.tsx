import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/perception/ui/table";

const products = [
  { name: "Wireless headphones", category: "Audio", stock: 124, price: 129 },
  { name: "Mechanical keyboard", category: "Peripherals", stock: 58, price: 189 },
  { name: "4K monitor, 27 inch", category: "Displays", stock: 12, price: 449 },
  { name: "USB-C dock", category: "Accessories", stock: 0, price: 99 },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function TableActions() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-end">Stock</TableHead>
          <TableHead className="text-end">Price</TableHead>
          <TableHead className="w-10">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.name}>
            <TableCell className="font-medium">{product.name}</TableCell>
            <TableCell>{product.category}</TableCell>
            <TableCell className="text-end tabular-nums">{product.stock}</TableCell>
            <TableCell className="text-end tabular-nums">{money.format(product.price)}</TableCell>
            <TableCell className="py-1">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon-sm" aria-label={`Open menu for ${product.name}`} />}
                >
                  <MoreHorizontal aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Pencil aria-hidden />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Copy aria-hidden />
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <Trash2 aria-hidden />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
