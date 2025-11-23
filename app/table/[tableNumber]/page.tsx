import React from "react";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { CustomerMenuView } from "@/components/customer/customer-menu-view";

interface TablePageProps {
  params: {
    tableNumber: string;
  };
  searchParams: {
    restaurant?: string;
  };
}

export default async function TablePage({
  params,
  searchParams,
}: TablePageProps) {
  const tableNumber = parseInt(params.tableNumber);
  const restaurantId = searchParams.restaurant;

  if (isNaN(tableNumber)) {
    notFound();
  }

  const where: any = { number: tableNumber };
  if (restaurantId) {
    where.restaurantId = restaurantId;
  }

  const table = await prisma.table.findFirst({
    where,
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          address: true,
          phone: true,
          logo: true,
        },
      },
    },
  });

  if (!table) {
    notFound();
  }

  return (
    <CustomerMenuView
      tableId={table.id}
      tableNumber={table.number}
      restaurant={table.restaurant}
    />
  );
}

