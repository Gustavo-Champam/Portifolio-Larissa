import Archive from '../../../../components/Archive';
import {categories} from '../../../../content/catalog';
import {notFound} from 'next/navigation';
type Props={params:Promise<{category:string}>};
export function generateStaticParams(){return categories.map(c=>({category:c.toLowerCase()}))}
async function getCat(params:Props['params']){const {category}=await params;return categories.find(c=>c.toLowerCase()===category)||notFound()}
export async function generateMetadata({params}:Props){const category=await getCat(params);return {title:category,description:'Projetos de '+category.toLowerCase()+' do portfólio de Larissa Tirabassi.'}}
export default async function Page({params}:Props){return <Archive category={await getCat(params)}/>}
