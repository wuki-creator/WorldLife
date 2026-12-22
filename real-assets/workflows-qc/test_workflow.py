import copy,json,unittest
from pathlib import Path
from run import execute,OPS,IMAGES
from scoring.calibrate import STRATA,calibrate
from scoring.benchmark import benchmark,recommend
from qc.metrics import instance_scores,local_mad,stage_summary,compensate,peptide_cv,tss_ratio,control_density
from qc.binning import grid
from qc.evidence import mask_area,upstream_scores
from downstream.analysis import neighbourhood,embedding,aggregate,paired_features
from downstream.quantify import region,compare
from downstream.ion_image import ion_image
ROOT=Path(__file__).resolve().parent

class Workflow(unittest.TestCase):
    def test_pipeline_and_registry(self):
        job=json.loads((ROOT/'example.json').read_text(encoding='utf8'))
        self.assertEqual(execute(job)['result']['paired_retention'],.25)
        for p in IMAGES:
            job['platform']=p
            with self.assertRaises(ValueError):execute(job)
        job['platform']='spatial-cite';job['mode']='registry'
        with self.assertRaises(ValueError):execute(job)
    def test_calibrated_reference(self):
        rules=json.loads((ROOT/'scoring/benchmark.json').read_text(encoding='utf8'))
        ctx=dict.fromkeys(STRATA,'fixture');g=dict.fromkeys(rules['gates'],True)
        def row(i,v,l):
            return dict(id=str(i),batch=str(i),context=ctx,gates=g,metrics=dict(umi8=v,tissueReads=v/2),expected=l)
        header=dict(platform='visium_hd',scope='same-bin',softwareVersion='demo',protocolId='fixture',rule=rules['version'],context=ctx,metricProfile='native')
        cohort=dict(**header,id='fixture',source='synthetic',validationReport='unit-test',training=[row(i,10+i,'pass') for i in range(10)],validation=[row(i,20,'pass') for i in range(100,129)]+[row(i,4,'fail') for i in range(200,259)])
        ref=calibrate(cohort,rules)
        sample=dict(**header,id='independent',batch='new',gates=g,values={'umi8':14.5,'tissueReads':7.25})
        res=benchmark(sample,ref,rules);self.assertEqual(res['score'],100)
        self.assertIsNone(benchmark(dict(sample,id='1'),ref,rules)['score'])
        self.assertIsNone(benchmark(dict(sample,context={**ctx,'unit':'other'}),ref,rules)['score'])
        self.assertIsNone(benchmark(sample,dict(ref,validated=False),rules)['score'])
        self.assertEqual(recommend([dict(res,task_eligible=True,bin_um=n) for n in (8,16)],16),8)
    def test_spatial_qc(self):
        self.assertEqual(instance_scores([[0,1],[0,2]],[[0,1],[0,2]])['f1'],1)
        self.assertEqual(local_mad([[0,0],[1,0],[2,0]],[1,1,1],2),[None]*3)
        self.assertEqual(mask_area([[1,1]],{'a':[[1,0]],'b':[[1,0]]},2)['usable_fraction'],.5)
        self.assertEqual(compensate([[5,7]],[[1,0],[0,1]])['corrected'],[[5,7]])
        self.assertEqual(control_density(2,3,10,2,2,5)['negative_per_probe_mm2'],.5)
        self.assertIsNone(tss_ratio(0,1,0,1))
        self.assertIsNone(peptide_cv([[None,1]])['median_cv_percent'])
        self.assertEqual(upstream_scores([0,.1,None],.05,'annotation_fdr','ion_formula','example','1')['retained'],1)
    def test_filter_and_bins(self):
        data=[{'id':'x','a':1},{'id':'y','a':4},{'id':'z'}]
        out=stage_summary(data,{'a':{'min':2}})
        self.assertEqual((out['retained'],out['excluded'],out['unassessed']),(1,1,1))
        bins=grid([dict(id='x',xy=[-1,0],value=2),dict(id='y',xy=[0,0],value=3)],2,[0,0])
        self.assertEqual([r['ix'] for r in bins],[-1,0]);self.assertEqual(sum(r['value'] for r in bins),5)
    def test_downstream(self):
        vec=[[3,2,1],[4,1,0],[1,2,4],[2,6,1]]
        for layer in ('rna','atac','processed_intensity'):
            self.assertEqual(len(embedding(vec,layer)['coordinates']),4)
        self.assertEqual(aggregate(vec,['a','a','b','b'])['a'],[7,3,1])
        pairs=paired_features([1,2,3],[3,1,2],list('abc'),list('cab'));self.assertEqual(pairs['rho'],1)
        neigh=neighbourhood([[0,0],[0,1],[0,0],[0,1]],list('ABAB'),list('1122'),2,11,1)
        self.assertEqual(neigh['n_edges'],2)
        self.assertEqual(region([[1,2],[3,4]],[[1,0],[0,1]],[2,3],2)['area_or_volume'],12)
        self.assertEqual(ion_image([dict(xy=[1,1],mz=[19,20,21],intensity=[4,3,2])],20,1)['pixels'][0]['ion'],3)
        self.assertEqual(compare([[1],[2],[3],[4]],['p'],list('abcd'),list('AABB'),'A','B')[0]['delta_log2'],2)
if __name__=='__main__':unittest.main()
