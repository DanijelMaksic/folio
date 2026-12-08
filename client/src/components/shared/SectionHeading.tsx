function SectionHeading({
   title,
   count,
}: {
   title: string;
   count?: number | undefined;
}) {
   return (
      <div className="flex items-center gap-3">
         <h3 className="text-xl font-medium">{title}</h3>
         {count && (
            <span className="dark:bg-secondary bg-background text-secondary-foreground text-lg px-2.5 rounded-md shadow-sm">
               {count}
            </span>
         )}
      </div>
   );
}

export default SectionHeading;
