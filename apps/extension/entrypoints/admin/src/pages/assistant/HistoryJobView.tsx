import { CompanyApi, CompanyCommentApi, JobApi, JobSnapshotApi, TagApi, LlmApi } from '@/common/api';
import { CompanyTagBO } from '@/common/data/bo/companyTagBO';
import { JobSnapshotSearchBO } from '@/common/data/bo/jobSnapshotSearchBO';
import { JobTagBO } from '@/common/data/bo/jobTagBO';
import { SearchJobBO } from '@/common/data/bo/searchJobBO';
import { getCommentsForCompany, getValidCompanyId } from '@/common/data/domain/company';
import { CompanyComment } from '@/common/data/domain/companyComment';
import { JobSnapshot } from '@/common/data/domain/jobSnapshot';
import { AnalysisConfigDTO } from '@/common/data/dto/analysisConfigDTO';
import { genIdFromText } from '@/common/utils';
import CompanyCommentWidget from '@/entrypoints/components/CompanyCommentWidget';
import JobSnapshotHistory from '@/entrypoints/components/JobSnapshotHistory';
import { Alert, Button, Empty, Flex, Pagination, Spin, Splitter } from 'antd';
import React from 'react';
import { useShallow } from 'zustand/shallow';
import BasicMap from '../../components/BasicMap';
import JobItemCard from '../../components/JobItemCard';
import JobModal from '../../components/JobModal';
import { CompanyTagEditData } from '../../data/CompanyTagEditData';
import { JobData } from '../../data/JobData';
import { JobTagEditData } from '../../data/JobTagEditData';
import { Page, useAnalysis } from '../../hooks/analysis';
import { useJob } from '../../hooks/job';
import useJobSnapshotStore from '../../store/JobSnapshotStore';
import './FavoriteJobView.css';
import styles from './FavoriteJobView.module.css';
const { queryAnalysisConfig } = useAnalysis();

const { convertToJobDataList, convertToJobData } = useJob();

const HistoryJobView: React.FC = () => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [dataRefresh, setDataRefresh] = useState(true);
  const [jobModalData, setJobModalData] = useState<JobData>();
  const [refresh, setRefresh] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchError, setSearchError] = useState(false);

  const [locateJobItem, setLocateJobItem] = useState(null);
  const [initLocateItem, setInitLocateItem] = useState(null);

  const [analysisConfig, setAnalysisConfig] = useState<AnalysisConfigDTO>(null);
  const [snapshotItems, setSnapshotItems] = useState<JobSnapshot>([]);
  const [jobSnapshotConfig] = useJobSnapshotStore(
    useShallow((state) => [state.config])
  );

  const [companyCommentItems, setCompanyCommentItems] = useState<CompanyComment>([]);

  const getSearchParam = () => {
    const searchParam = new SearchJobBO();
    searchParam.pageNum = page;
    searchParam.pageSize = pageSize;
    searchParam.hasBrowseTime = true;
    searchParam.orderByColumn = 'latestBrowseDetailDatetime';
    searchParam.orderBy = 'DESC';
    return searchParam;
  };

  useEffect(() => {
    const getAnalysisConfig = async () => {
      const config = await queryAnalysisConfig();
      if (config && config.enable) {
        setAnalysisConfig(
          Object.assign(
            {
              auto: config.autoAnalysisPages
                ? config.autoAnalysisPages.includes(Page.ADMIN_HISTORY)
                : false,
            },
            config
          )
        );
      } else {
        setAnalysisConfig(null);
      }
    };
    getAnalysisConfig();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSearchError(false);
    setSnapshotItems([]);
    setCompanyCommentItems([]);
    const search = async () => {
      try {
        const searchResult = await JobApi.searchJob(getSearchParam());
        if (cancelled) return;
        const filter = data.filter(
          (item) => item.longitude == null || item.latitude == null
        );
        if (filter != null && filter.length > 0) {
          setInitLocateItem(convertToJobData(filter[0]));
        } else {
          setInitLocateItem(null);
        }
        setTotal(parseInt(searchResult.total));
        setData(convertToJobDataList(searchResult.items));
        if (!searchResult.items.length) return;

        if (jobSnapshotConfig.enable) {
          void getSnapshotItemsByJobIds(searchResult.items.map((item) => item.jobId))
            .then((items) => {
              if (!cancelled) setSnapshotItems(items);
            })
            .catch(() => {
              if (!cancelled) setSnapshotItems([]);
            });
        }
        try {
          const companyIds = searchResult.items
            .map((item) => getValidCompanyId(item.jobCompanyName))
            .filter((id): id is string => id !== null);
          if (companyIds.length) void CompanyCommentApi.companyCommentSearch({
            companyId: companyIds,
          })
            .then((result) => {
              if (!cancelled) setCompanyCommentItems([...result.items]);
            })
            .catch(() => {
              if (!cancelled) setCompanyCommentItems([]);
            });
        } catch {
          if (!cancelled) setCompanyCommentItems([]);
        }
      } catch {
        if (cancelled) return;
        setSearchError(true);
        setData([]);
        setTotal(0);
        setSnapshotItems([]);
        setCompanyCommentItems([]);
        setInitLocateItem(null);
        setLocateJobItem(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void search();
    return () => { cancelled = true; };
  }, [page, pageSize, dataRefresh, jobSnapshotConfig.enable]);

  const onCardClickHandle = (data: JobData) => {
    setJobModalData(data);
    setRefresh(!refresh);
  };

  const onJobItemLocateHandle = (data: JobData) => {
    setLocateJobItem(data);
  };

  const getSnapshotItemsByJobIds = async (jobIds: string[]) => {
    const jobSnapshotSearchBO = new JobSnapshotSearchBO();
    jobSnapshotSearchBO.orderByColumn = 'updateDatetime';
    jobSnapshotSearchBO.orderBy = 'DESC';
    jobSnapshotSearchBO.jobIds = jobIds;
    jobSnapshotSearchBO.skipContent = true;
    const { items } = await JobSnapshotApi.jobSnapshotSearch(
      jobSnapshotSearchBO
    );
    return items;
  };

  const getSnapshotItemsByJobIdCallback = async (jobId: string) => {
    return await getSnapshotItemsByJobIds([jobId]);
  };

  const getSnapshotItemByIdCallback = async (id: string) => {
    return await JobSnapshotApi.jobSnapshotGetById(id);
  };

  const onJobTagSave = async (data: JobTagEditData) => {
    const { id, tags } = data;
    let bo = new JobTagBO();
    bo.jobId = id;
    bo.tags = tags;
    await JobApi.jobTagAddOrUpdate(bo);
    setDataRefresh(!dataRefresh);
  }

  const getAllTagFunction = async () => {
    let allTags = await TagApi.getAllTag();
    let tagItems = [];
    allTags.forEach((item) => {
      tagItems.push({ value: item.tagName, code: item.tagId });
    });
    return tagItems;
  }

  const onCompanyTagSave = async (data: CompanyTagEditData) => {
    const { name, tags } = data;
    const companyTagBO = new CompanyTagBO();
    companyTagBO.companyName = name;
    companyTagBO.tags = tags;
    await CompanyApi.addOrUpdateCompanyTag(companyTagBO);
    setDataRefresh(!dataRefresh);
  };

  return (
    <>
      <Flex vertical className={styles.main}>
        {searchError && (
          <Alert
            type="error"
            showIcon
            message="历史职位查询失败"
            action={<Button size="small" onClick={() => setDataRefresh((value) => !value)}>重试</Button>}
          />
        )}
        <Flex
          flex={1}
          vertical={false}
          gap="small"
          wrap
          style={{ overflow: 'hidden' }}
        >
          <Splitter style={{ boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
            <Splitter.Panel
              collapsible
              defaultSize={380}
              min={380}
              style={{ overflow: 'hidden' }}
            >
              <Flex
                align="center"
                justify="center"
                wrap
                className={styles.itemList}
              >
                <Spin
                  spinning={loading}
                  prefixCls="FavoriteJobView"
                >
                  {data && data.length > 0 ? (
                    data.map((item, index) => (
                      <JobItemCard
                        key={item.id}
                        data={item}
                        className={styles.item}
                        onCardClick={onCardClickHandle}
                        onLocate={onJobItemLocateHandle}
                        analysisConfig={
                          analysisConfig
                            ? Object.assign(
                              { demand: `${item.name}\n${item.desc}` },
                              analysisConfig
                            )
                            : null
                        }
                        onLlmRequest={async (_url: string, body: string | object) => {
                          return await LlmApi.llmCompletion(body);
                        }}
                        historyElement={
                          jobSnapshotConfig.enable ? (
                            <JobSnapshotHistory
                              key={snapshotItems.length}
                              jobId={item.id}
                              getSnapshotTotalCallback={async () => {
                                return snapshotItems.filter(
                                  (snapshot) => snapshot.jobId == item.id
                                ).length;
                              }}
                              getSnapshotItemsByJobIdCallback={
                                getSnapshotItemsByJobIdCallback
                              }
                              getSnapshotItemByIdCallback={
                                getSnapshotItemByIdCallback
                              }
                              icon={
                                <div
                                  className="i-ix:history-list w-3.5 h-3.5"
                                />
                              }
                            />
                          ) : null
                        }
                        companyCommentElement={
                          <CompanyCommentWidget
                            companyName={item?.company?.name}
                            companyCommentList={
                              getCommentsForCompany(companyCommentItems, item.company?.name)
                            }></CompanyCommentWidget>
                        }
                        validJobId={async (value) => {
                          return (await JobApi.jobTagGetAllDTOByJobIds([value])).length <= 0;
                        }}
                        onJobTagSave={onJobTagSave}
                        getAllTagFunction={getAllTagFunction}
                        validCompanyName={async (value) => {
                          return (await CompanyApi.getAllCompanyTagDTOByCompanyId(genIdFromText(value))).length <= 0;
                        }}
                        onCompanyTagSave={onCompanyTagSave}
                      ></JobItemCard>
                    ))
                  ) : !loading && !searchError ? (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  ) : null}
                </Spin>
              </Flex>
            </Splitter.Panel>
            <Splitter.Panel collapsible>
              <BasicMap
                longitude={116.3912757}
                latitude={39.906217}
                zoom={3}
                data={data}
                locateItem={locateJobItem}
                initLocateItem={initLocateItem}
              ></BasicMap>
            </Splitter.Panel>
          </Splitter>
        </Flex>
        <Flex>
          {loading ? (
            <span role="status">正在加载浏览历史…</span>
          ) : !searchError ? (
            <Pagination
              className={styles.pagging}
              total={total}
              current={page}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total) => `共 ${total} 条记录`}
              onChange={(page, pageSize) => {
                setPage(page);
                setPageSize(pageSize);
              }}
              pageSizeOptions={[20, 50, 100, 200]}
            />
          ) : null}
        </Flex>
      </Flex>
      <JobModal data={jobModalData} refresh={refresh}></JobModal>
    </>
  );
};

export default HistoryJobView;
